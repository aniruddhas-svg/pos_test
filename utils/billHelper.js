const calculateBillSummary = (items = []) => {
  //frames & items total (sum of price * quantity)
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  //18% GST on subtotal
  const gst_amount = Math.round(subtotal * 0.18);

  //final payable total
  const total_price = subtotal + gst_amount;

  return {
    frames_total: subtotal,
    lenses_total: 0,
    subtotal,
    gst_amount,
    total_price
  };
};

module.exports = { calculateBillSummary };
