// Convert USD → INR
export const convertToINR = (usd) => {
    if (!usd) return 0;
    return usd * 83;
};

// Format INR
export const formatINR = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amount);
};