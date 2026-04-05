const pool = require("../config/db.config");

exports.getOrderPage = async (req, res) => {
  try {
    console.log("getOrderPage executed by worker:", process.pid);

    const id = req.params.id;
    const result = await pool.query(`SELECT * FROM products WHERE id = $1`, [id]);

    if (result.rowCount === 0) {
      return res.status(404).send("Product not found");
    }

    const data = result.rows[0];
    const productPrice = parseFloat(data.price);

    const deliveryCharge = productPrice > 1000 ? 0 : 99;
    const discount = productPrice > 1000 ? productPrice * 0.1 : 0;
    const Total = productPrice - discount + deliveryCharge;

    res.render("order", {
      name: data.name,
      productId: data.id,
      price: productPrice.toFixed(2),
      discount: discount.toFixed(2),
      deliveryCharge: deliveryCharge.toFixed(2),
      Total: Total.toFixed(2),
    });

  } catch (err) {
    res.status(500).send("Something went wrong: " + err.message);
  }
};

exports.createOrder = async (req, res) => {
  try {
    console.log("createOrder executed by worker:", process.pid);
  

    const {
      productId,
      productPrice,
      deliveryCharge,
      discount,
      totalAmount,
      customerName,
      customerEmail,
      deliveryAddress,
    } = req.body;

    // Bug fix 1: was reassigning const checkProduct
    const checkProductResult = await pool.query(
      `SELECT * FROM products WHERE id = $1`,
      [productId]
    );

    if (checkProductResult.rowCount === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = checkProductResult.rows[0];

    // Bug fix 2: use parseFloat for proper comparison
    if (parseFloat(product.price) !== parseFloat(productPrice)) {
      return res.status(400).json({ message: "Product price mismatch — price has been updated" });
    }

    // Bug fix 3: missing customerName, customerEmail, customerAddress in INSERT
    // Step 1 — Insert into orders table
    const orderResult = await pool.query(
      `INSERT INTO orders 
        (customer_name, customer_email, customer_address, total_price, delivery_charge, discount, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING id`,
      [
        customerName,
        customerEmail,
        deliveryAddress,
        parseFloat(totalAmount),
        parseFloat(deliveryCharge),
        parseFloat(discount),
      ]
    );

    const orderId = orderResult.rows[0].id;

    // Step 2 — Insert into order_items table
    await pool.query(
      `INSERT INTO order_items (order_id, product_id, price)
       VALUES ($1, $2, $3)`,
      [orderId, productId, parseFloat(productPrice)]
    );

    // Step 3 — Generate unique receipt code and insert into receipts
    const receiptCode = `RCP-${Date.now()}-${orderId}`;

    await pool.query(
      `INSERT INTO receipts (order_id, receipt_code)
       VALUES ($1, $2)`,
      [orderId, receiptCode]
    );

    return res.status(201).json({
      message: "Order created successfully",
      orderId,
      receiptCode,
    });

  } catch (err) {
    console.error("createOrder error:", err.message);
    res.status(500).json({ error: "Something went wrong", details: err.message });
  }
};
