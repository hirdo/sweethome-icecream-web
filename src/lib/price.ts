export const formatPrice = (price: number, isEnglish: boolean) => (isEnglish ? `$${price.toFixed(2)}` : `${price.toLocaleString("vi-VN")}đ`);
