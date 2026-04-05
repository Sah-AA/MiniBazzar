const pool = require("../config/db.config");
const WorkerPool = require("../workers/workerPool");
const path = require("path");


const pdfPool = new WorkerPool(
  path.join(__dirname, "../workers/pdfWorker.js"),
  4  
);

exports.getReceipt = async (req, res) => {
  try {
    console.log("getReceipt executed by cluster worker:", process.pid);

    const orderId = req.params.id;

    const orderResult = await pool.query(`SELECT * FROM orders WHERE id = $1`, [orderId]);
    if (orderResult.rowCount === 0) return res.status(404).send("Order not found");
    const order = orderResult.rows[0];

    const receiptResult = await pool.query(`SELECT * FROM receipts WHERE order_id = $1`, [orderId]);
    if (receiptResult.rowCount === 0) return res.status(404).send("Receipt not found");
    const receipt = receiptResult.rows[0];

    const itemResult = await pool.query(
      `SELECT oi.price, p.name FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = $1`, [orderId]
    );
    const item = itemResult.rows[0];

    const createdAt = new Date(order.created_at).toLocaleDateString("en-IN", {
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

    const receiptData = {
      orderId:         order.id,
      receiptCode:     receipt.receipt_code,
      createdAt,
      status:          order.status,
      customerName:    order.customer_name,
      customerEmail:   order.customer_email,
      customerAddress: order.customer_address,
      productName:     item.name,
      productPrice:    parseFloat(item.price).toFixed(2),
      deliveryCharge:  parseFloat(order.delivery_charge).toFixed(2),
      discount:        parseFloat(order.discount).toFixed(2),
      totalPrice:      parseFloat(order.total_price).toFixed(2),
    };

    // use pool instead of creating new worker!
    pdfPool.run(receiptData)
      .then((result) => {
        if (result.success) {
          console.log("PDF ready:", result.filePath);
        }
      })
      .catch((err) => {
        console.error("PDF failed:", err.message);
      });

    // render immediately without waiting
    res.render("receipt", receiptData);

  } catch (err) {
    console.error("getReceipt error:", err.message);
    res.status(500).send("Something went wrong: " + err.message);
  }
};