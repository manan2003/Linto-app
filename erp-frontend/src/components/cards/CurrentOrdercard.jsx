export default function CurrentOrderCard({ order }) {
  if (!order) return <p>No active order.</p>;

  return (
    <div className="current-order-box">
      <p><strong>Order ID:</strong> {order.id}</p>
      <p><strong>Items:</strong> {order.items_count}</p>
      <p><strong>Total:</strong> ₹{order.total_amount}</p>
      <p><strong>Status:</strong> {order.status}</p>
      <p><strong>Expected Delivery:</strong> {order.expected_delivery}</p>
    </div>
  );
}
