import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const fetchPayment = async (orderId: string) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { isSignedIn: false, order: null, account: null };
  const [order, account] = await Promise.all([
    supabase.from("orders").select("total, total_usd, payment_status, payment_code, payment_expires_at").eq("id", orderId).maybeSingle(),
    supabase.from("shop_bank_account").select("bank_bin, bank_name, account_number, account_name").maybeSingle(),
  ]);
  if (order.error) throw order.error;
  if (account.error) throw account.error;
  return { isSignedIn: true, order: order.data, account: account.data };
};

/** An order's payment and the account to pay into. Looks again every few seconds until the money has arrived. */
export const useOrderPayment = (orderId: string) => {
  const { data, isPending, isError, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["order-payment", orderId],
    queryFn: () => fetchPayment(orderId),
    retry: 1,
    refetchInterval: (query) => (query.state.data?.order?.payment_status === "pending" ? 5000 : false),
  });
  const order = data?.order ?? null;
  const isPaid = order?.payment_status === "completed";
  const isExpired = !isPaid && !!order?.payment_expires_at && dataUpdatedAt > Date.parse(order.payment_expires_at);
  return { isSignedIn: data?.isSignedIn ?? true, order, account: data?.account ?? null, isPaid, isExpired, isPending, isError: isError && !data, refetch };
};

