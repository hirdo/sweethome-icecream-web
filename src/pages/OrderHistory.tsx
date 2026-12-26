import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { paymentPath } from "@/lib/checkout";
import { formatPrice } from "@/lib/price";
import { Loader2, Filter, Package, Calendar, Clock } from "lucide-react";
import { Database } from "@/integrations/supabase/types";
import { MixContents, OrderItemPicture } from "@/components/OrderItem";
import { CUSTOM_MIX_NAME, type OrderedMix } from "@/lib/iceCream/order";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";

type Order = Database["public"]["Tables"]["orders"]["Row"] & {
  order_status_lov: {
    id: number;
    description_en: string;
    description_vi: string;
  };
  items: Array<{
    name: string;
    name_en: string;
    quantity: number;
    price: number;
    price_usd: number;
    total: number;
    total_usd: number;
    image_url: string;
    mix: OrderedMix | null;
  }>;
};

type OrderStatus = {
  id: number;
  description_en: string;
  description_vi: string;
};

const ORDER_STATUSES: OrderStatus[] = [
  { id: 1, description_en: "pending", description_vi: "đang chờ" },
  { id: 2, description_en: "processing", description_vi: "đang xử lý" },
  { id: 3, description_en: "completed", description_vi: "hoàn thành" },
  { id: 4, description_en: "cancelled", description_vi: "đã hủy" },
  { id: 5, description_en: "refunded", description_vi: "hoàn tiền" }
];

const BADGE_COLORS: Record<number, { badge: string; dot: string }> = {
  1: { badge: "bg-yellow-100 text-yellow-800 border-yellow-200", dot: "bg-yellow-500" },
  2: { badge: "bg-blue-100 text-blue-800 border-blue-200", dot: "bg-blue-500" },
  3: { badge: "bg-green-100 text-green-800 border-green-200", dot: "bg-green-500" },
  4: { badge: "bg-red-100 text-red-800 border-red-200", dot: "bg-red-500" },
  5: { badge: "bg-purple-100 text-purple-800 border-purple-200", dot: "bg-purple-500" },
};

const OrderStatusBadge = ({ order }: { order: Order }) => {
  const { t, i18n } = useTranslation();
  const { id, description_en, description_vi } = order.order_status_lov;
  const colors = BADGE_COLORS[id] ?? BADGE_COLORS[1];
  // Until the money is there, that is what matters about an order.
  const text =
    id === 1 && order.payment_status === "pending"
      ? t(canStillPay(order) ? "orderHistory.awaitingPayment" : "orderHistory.paymentExpired")
      : i18n.language === "en" ? description_en : description_vi;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${colors.badge} flex items-center w-fit gap-1.5`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {text.charAt(0).toUpperCase() + text.slice(1)}
    </span>
  );
};

const canStillPay = (order: Order) =>
  order.order_status_id === 1 && order.payment_status === "pending" && !!order.payment_expires_at && Date.parse(order.payment_expires_at) > Date.now();

const OrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<number | "all">("all");
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';

  const money = (price: number) => formatPrice(price, isEnglish);
  useEffect(() => {
    const fetchOrders = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        navigate("/auth");
        return;
      }

      try {
        let query = supabase
          .from("orders")
          .select(`
            *,
            order_status_lov (
              id,
              description_en,
              description_vi
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (selectedStatus !== "all") {
          query = query.eq("order_status_id", selectedStatus);
        }

        const { data: ordersData, error: ordersError } = await query;

        if (ordersError) throw ordersError;

        const ordersWithItems = await Promise.all(
          (ordersData || []).map(async (order) => {
            const { data: itemsData, error: itemsError } = await supabase
              .from("order_items")
              .select(`
                *,
                flavors (
                  name,
                  name_en,
                  image_url
                )
              `)
              .eq("order_id", order.id);

            if (itemsError) throw itemsError;

            return {
              ...order,
              items: (itemsData || []).map((item) => ({
                name: item.mix ? CUSTOM_MIX_NAME.name : item.flavors?.name || "Unknown Flavor",
                name_en: item.mix ? CUSTOM_MIX_NAME.name_en : item.flavors?.name_en || "Unknown Flavor",
                quantity: item.quantity,
                price: item.price,
                price_usd: item.price_usd,
                total: item.total,
                total_usd: item.total_usd,
                image_url: item.flavors?.image_url || "",
                mix: (item.mix as OrderedMix | null) ?? null
              }))
            };
          })
        );

        setOrders(ordersWithItems);
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch order history. Please try again later.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate, toast, selectedStatus]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Package className="h-8 w-8 text-orange-500" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-400 bg-clip-text text-transparent">
              {t('common.orderHistory')}
            </h1>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm">
            <Filter className="h-5 w-5 text-orange-500" />
            <Select
              value={selectedStatus.toString()}
              onValueChange={(value) => setSelectedStatus(value === "all" ? "all" : parseInt(value))}
            >
              <SelectTrigger className="w-[180px] border-none focus:ring-1 focus:ring-orange-500">
                <SelectValue placeholder={t('orderHistory.filterByStatus')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('orderHistory.allOrders')}</SelectItem>
                {ORDER_STATUSES.map((status) => (
                  <SelectItem key={status.id} value={status.id.toString()}>
                    {isEnglish ? status.description_en.charAt(0).toUpperCase() + status.description_en.slice(1) : 
                    status.description_vi.charAt(0).toUpperCase() + status.description_vi.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
          </div>
        ) : orders.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 bg-white rounded-2xl shadow-lg shadow-orange-100/50"
          >
            <Package className="h-16 w-16 mx-auto mb-4 text-orange-200" />
            <p className="text-gray-500 mb-4">{t('orders.noOrders')}</p>
            <Button
              onClick={() => navigate("/menu")}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              {t('orders.viewMenu')}
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="group"
                >
                  <Card className="overflow-hidden border-orange-100 hover:border-orange-200 transition-all duration-200 shadow-lg shadow-orange-100/20 hover:shadow-orange-100/40">
                    <CardHeader className="bg-gradient-to-r from-orange-50/50 to-white border-b border-orange-100">
                      <CardTitle className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                          <span className="text-lg font-bold text-orange-600">
                            {t("orderHistory.order", { code: order.payment_code ?? order.id.slice(0, 8) })}
                          </span>
                          <OrderStatusBadge order={order} />
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(order.created_at || "").toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{new Date(order.created_at || "").toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-6">
                        <div className="grid gap-4">
                          {order.items.map((item, index) => (
                            <div 
                              key={index} 
                              className="flex justify-between items-center p-3 rounded-lg bg-orange-50/50 group-hover:bg-orange-50 transition-colors duration-200"
                            >
                              <div className="flex items-center gap-4">
                                {item.image_url || item.mix ? (
                                  <OrderItemPicture
                                    src={item.image_url}
                                    alt={isEnglish ? item.name_en : item.name}
                                    nameEn={item.name_en}
                                    mix={item.mix}
                                    className="w-16 h-16 rounded-lg shadow-md"
                                  />
                                ) : (
                                  <div className="bg-white p-2 rounded-md w-16 h-16 flex items-center justify-center">
                                    <Package className="h-8 w-8 text-orange-500" />
                                  </div>
                                )}
                                <div>
                                  <p className="font-medium text-gray-800">{isEnglish ? item.name_en : item.name}</p>
                                  <MixContents mix={item.mix} />
                                  <p className="text-sm text-gray-500">{t('payment.quantity')}: {item.quantity}</p>
                                  <p className="text-sm font-medium text-orange-600 mt-1">
                                    {money(isEnglish ? item.price_usd : item.price)} x {item.quantity}
                                  </p>
                                </div>
                              </div>
                              <span className="font-medium text-orange-600 text-lg">
                                {money(isEnglish ? item.total_usd : item.total)}
                              </span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="space-y-3 pt-4 border-t border-orange-100">
                          <div className="flex justify-between text-gray-600">
                            <span>{t('payment.subtotal')}</span>
                            <span>{money(isEnglish ? order.subtotal_usd : order.subtotal)}</span>
                          </div>
                          <div className="flex justify-between text-gray-600">
                            <span>{t('payment.shippingFee')}</span>
                            <span>{money(isEnglish ? order.shipping_fee_usd : order.shipping_fee)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold text-orange-600 pt-2 border-t border-orange-100">
                            <span>{t('payment.total')}</span>
                            <span>{money(isEnglish ? order.total_usd : order.total)}</span>
                          </div>
                          {canStillPay(order) && (
                            <div className="pt-2 text-right">
                              <Button asChild className="bg-orange-600 text-white hover:bg-orange-700">
                                <Link to={paymentPath(order.id)}>{t('orderHistory.payNow')}</Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;

