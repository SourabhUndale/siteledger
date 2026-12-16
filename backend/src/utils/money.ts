// The database stores integer paise; the API speaks rupees. This avoids float drift in totals.
export const toPaise = (rupees: number) => Math.round(rupees * 100)
export const toRupees = (paise: number) => paise / 100
export const statusFor = (amount: number, paid: number) => paid === 0 ? 'Unpaid' : paid >= amount ? 'Paid' : 'Partially paid'
