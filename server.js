const express = require('express');
const cookieParser = require('cookie-parser');
const pool = require('./config/db.config');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');
const guestToken = require('./middleware/guestToken');
const { globalLimiter } = require('./middleware/rateLimiter');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', './views');

app.use(guestToken);
app.use(globalLimiter);

app.use('/', productRoutes);
app.use('/orders', orderRoutes);
app.use('/receipt', require('./routes/receipt.routes'));

app.get('/db-test', async (req, res) => {
    try {
        const result = await pool.query(`SELECT NOW()`);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('Nodemon auto restart working !')
    console.log(`Worker ${process.pid} running on port ${PORT}`);
});

module.exports = app;