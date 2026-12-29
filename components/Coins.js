// no 'use client' here: the server page and the client preview both use this
export const coins = (amount) => <span className="coins"><img src="/logo.png" alt="noodle coins" />{amount.toLocaleString('en-US')}</span>;
