export const todayISO = () => new Date().toISOString().slice(0, 10);
export const currentMonthISO = () => `${new Date().toISOString().slice(0, 7)}-01`;
