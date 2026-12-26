import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { MixContents, OrderItemPicture } from "@/components/OrderItem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2, CreditCard, QrCode, Truck, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { paymentPath, refusalKey, SHIPPING_FEES, toOrderLines, type ShippingMethod } from "@/lib/checkout";
import { formatPrice } from "@/lib/price";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface ShippingFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  shippingMethod: ShippingMethod;
}

export default function Payment() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ShippingFormData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    shippingMethod: "standard",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const money = (price: number) => formatPrice(price, isEnglish);

  const shippingFee = SHIPPING_FEES[formData.shippingMethod];
  const subtotal = {
    vnd: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    usd: items.reduce((sum, item) => sum + item.price_usd * item.quantity, 0),
  };
  const total = { vnd: subtotal.vnd + shippingFee.vnd, usd: subtotal.usd + shippingFee.usd };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // The database looks up the prices and saves the whole order at once, or nothing at all.
    const { data: orderId, error } = await supabase.rpc("create_order", {
      p_items: toOrderLines(items),
      p_customer_name: formData.name,
      p_email: formData.email,
      p_phone: formData.phone,
      p_address: formData.address,
      p_shipping_method: formData.shippingMethod,
      p_expected_total: total.vnd,
    });
    setIsProcessing(false);

    if (error) {
      // 42501: only signed-in customers may use create_order.
      if (error.code === "42501" || error.message === "not_signed_in") {
        toast.info(t("payment.errors.not_signed_in"));
        navigate("/auth", { state: { from: "/payment" } });
      } else {
        toast.error(t(refusalKey(error.message)));
      }
      return;
    }
    setIsOrdered(true);
    clearCart();
    navigate(paymentPath(orderId), { replace: true });
  };

  if (items.length === 0) return isOrdered ? null : <Navigate to="/menu" replace />;

  const currency = isEnglish ? "usd" : "vnd";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingBag className="w-8 h-8 text-orange-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-400 bg-clip-text text-transparent">
            {t('payment.title')}
          </h1>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Order Summary */}
          <div className="bg-white rounded-2xl shadow-lg shadow-orange-100/50 p-8 h-fit">
            <div className="flex items-center gap-3 mb-6">
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-semibold text-gray-800">{t('payment.orderSummary')}</h2>
            </div>
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center border-b border-orange-100 pb-6">
                  <div className="flex items-center gap-4">
                    <OrderItemPicture
                      src={item.image_url}
                      alt={isEnglish ? item.name_en : item.name}
                      nameEn={item.name_en}
                      mix={item.mix}
                      className="w-20 h-20 rounded-xl shadow-md"
                    />
                    <div>
                      <h3 className="font-medium text-gray-800">{isEnglish ? item.name_en : item.name}</h3>
                      <MixContents mix={item.mix} />
                      <p className="text-sm text-gray-500">{t('payment.quantity')}: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-medium text-orange-600">
                    {money((isEnglish ? item.price_usd : item.price) * item.quantity)}
                  </span>
                </div>
              ))}
              
              <div className="space-y-4 pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>{t('payment.subtotal')}</span>
                  <span>{money(subtotal[currency])}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>{t('payment.shippingFee')}</span>
                  <span>{money(shippingFee[currency])}</span>
                </div>
                <div className="flex justify-between text-xl font-semibold pt-4 border-t border-orange-100">
                  <span className="text-gray-800">{t('payment.total')}</span>
                  <span className="text-orange-600">{money(total[currency])}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Shipping & Payment */}
          <div className="space-y-6">
            {/* Shipping Information */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white rounded-2xl shadow-lg shadow-orange-100/50 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Truck className="w-5 h-5 text-orange-500" />
                  <h2 className="text-xl font-semibold text-gray-800">{t('payment.shippingInformation')}</h2>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-gray-700">{t('payment.name')}</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      maxLength={255}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="mt-1.5 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-gray-700">{t('payment.email')}</Label>
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      maxLength={255}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="mt-1.5 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-gray-700">{t('payment.phone')}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      pattern="[0-9+\(\)\. \-]{8,20}"
                      title={t('payment.phoneHint')}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                      className="mt-1.5 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="address" className="text-gray-700">{t('payment.address')}</Label>
                    <Input
                      id="address"
                      autoComplete="street-address"
                      maxLength={500}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required
                      className="mt-1.5 border-orange-200 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </div>

                  <div className="pt-2">
                    <Label className="text-gray-700 mb-3 block">{t('payment.shippingMethod')}</Label>
                    <RadioGroup
                      value={formData.shippingMethod}
                      onValueChange={(value: ShippingMethod) =>
                        setFormData({ ...formData, shippingMethod: value })
                      }
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between border border-orange-200 rounded-xl p-4 transition-colors hover:bg-orange-50/50">
                        <div className="flex items-center gap-3">
                          <RadioGroupItem value="standard" id="standard" className="text-orange-500" />
                          <Label htmlFor="standard" className="font-normal cursor-pointer">
                            {t('payment.standardShipping')}
                          </Label>
                        </div>
                        <span className="text-orange-600 font-medium">
                          {money(SHIPPING_FEES.standard[currency])}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border border-orange-200 rounded-xl p-4 transition-colors hover:bg-orange-50/50">
                        <div className="flex items-center gap-3">
                          <RadioGroupItem value="express" id="express" className="text-orange-500" />
                          <Label htmlFor="express" className="font-normal cursor-pointer">
                            {t('payment.expressShipping')}
                          </Label>
                        </div>
                        <span className="text-orange-600 font-medium">
                          {money(SHIPPING_FEES.express[currency])}
                        </span>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl shadow-lg shadow-orange-100/50 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-5 h-5 text-orange-500" />
                  <h2 className="text-xl font-semibold text-gray-800">{t('payment.paymentMethod')}</h2>
                </div>

                <RadioGroup value="qr" className="space-y-3">
                  <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-orange-400 bg-orange-50/50 p-4">
                    <div className="flex items-start gap-3">
                      <RadioGroupItem value="qr" id="qr" className="mt-0.5 text-orange-500" aria-describedby="qr-hint" />
                      <div>
                        <Label htmlFor="qr" className="cursor-pointer text-base text-gray-800">{t('payment.qr')}</Label>
                        <p id="qr-hint" className="mt-1 text-sm text-gray-600">{t('payment.qrHint')}</p>
                      </div>
                    </div>
                    <QrCode aria-hidden className="h-9 w-9 shrink-0 text-orange-600" />
                  </div>
                  {/* Needs a business account with MoMo first. */}
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="momo" id="momo" disabled />
                      <Label htmlFor="momo" className="text-base font-normal text-gray-500">{t('payment.momo')}</Label>
                    </div>
                    <span className="rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-600">{t('payment.notSupported')}</span>
                  </div>
                </RadioGroup>
              </div>

              <Button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-xl py-6 text-lg font-semibold hover:from-orange-700 hover:to-orange-600 transition-all duration-300 shadow-lg shadow-orange-200/50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('payment.processing')}
                  </>
                ) : (
                  t('payment.confirmOrder')
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

