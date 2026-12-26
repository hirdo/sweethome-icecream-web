/** Where a VietQR code sends the money, how much, and what is written in the transfer. */
export interface Transfer {
  /** Six digits that stand for the bank, such as 970436 for Vietcombank. */
  bankBin: string;
  accountNumber: string;
  /** Whole đồng. */
  amount: number;
  /** Letters and digits only. */
  message: string;
}

/** One field: two digits for its name, two for its length, then the value. */
const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;

/** The check digits that every scanner recalculates (CRC-16/CCITT-FALSE). */
const checksum = (text: string) => {
  let crc = 0xffff;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
};

/** The text inside a VietQR code (NAPAS, built on the EMVCo standard). Vietnamese banking apps fill in the whole transfer from it. */
export const vietQr = ({ bankBin, accountNumber, amount, message }: Transfer) => {
  const account = field("00", bankBin) + field("01", accountNumber);
  const body = [
    field("00", "01"),
    field("01", "12"), // for one payment only
    field("38", field("00", "A000000727") + field("01", account) + field("02", "QRIBFTTA")),
    field("53", "704"), // đồng
    field("54", String(Math.round(amount))),
    field("58", "VN"),
    field("62", field("08", message)),
    "6304",
  ].join("");
  return body + checksum(body);
};

