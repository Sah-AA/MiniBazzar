const pool = require('../config/db.config');
const redis = require('../config/redis.config');

exports.getHome = (req,res)=>{
    res.render('home');
}

exports.getProductsPage = (req,res)=>{
    console.log("getProductsPage executed by worker:", process.pid);
    res.render('products');
}

exports.getProductList = async(req,res)=>{
    console.log("getProductList executed by worker:", process.pid);
    try{
        const totalItems = parseInt((await pool.query('SELECT COUNT(*) FROM products')).rows[0].count);
        const limit = Math.min(parseInt(req.query.limit) || 10, totalItems);  
        const totalPages = Math.ceil(totalItems / limit);
        const page = Math.min(parseInt(req.query.page) || 1, totalPages);
        const offset = (page - 1) * limit;

        // Step 1: Build unique cache key for this query
        const cacheKey = `products:page=${page}:limit=${limit}`;

        // Step 2: Check Redis first (String — because we always need the full list)
        const cached = await redis.get(cacheKey);
        if(cached){
            console.log(`Cache HIT for key: ${cacheKey}`);
            return res.status(200).json(JSON.parse(cached));
        }

        // Step 3: Cache miss — fetch from PostgreSQL
        console.log(`Cache MISS for key: ${cacheKey} — querying PostgreSQL`);
        const query = `SELECT * FROM products limit $1 offset $2`;
        const values = [limit, offset];
        const result = await pool.query(query, values);

        const responseData = {
            data: result.rows,
            totalItems,
            totalPages,
            currentPage: page
        };

        // Step 4: Store in Redis as String with 60 second TTL
        await redis.set(cacheKey, JSON.stringify(responseData), 'EX', 60);
        console.log(`Cached key: ${cacheKey} for 60 seconds`);

        res.status(200).json(responseData);

    }catch(err){
        console.error(err);
        res.status(500).json({error: 'Failed to fetch products', details: err.message});
    }
}

exports.getProductById = async(req,res)=>{
    console.log("getProductById executed by worker:", process.pid);
    try{
        const id = req.params.id;
        const cacheKey = `product:${id}`;

        // Step 1: Check Redis Hash first
        const cached = await redis.hgetall(cacheKey);

        // hgetall returns {} if key doesn't exist — so we check if it has keys
        if(cached && Object.keys(cached).length > 0){
            console.log(`Cache HIT (Hash) for key: ${cacheKey}`);

            // Redis stores everything as strings — convert numeric fields back
            const data = {
                ...cached,
                id: parseInt(cached.id),
                price: parseFloat(cached.price),
                stock: parseInt(cached.stock)
            };
            return res.render('product-details', { data });
        }

        // Step 2: Cache miss — fetch from PostgreSQL
        console.log(`Cache MISS (Hash) for key: ${cacheKey} — querying PostgreSQL`);
        const query = `SELECT * FROM products WHERE id=$1`;
        const result = await pool.query(query, [id]);
        const data = result.rows[0];

        if(!data){
            return res.status(404).json({ error: 'Product not found' });
        }

        // Step 3: Store in Redis as Hash with 120 second TTL
        // hset accepts an object directly in ioredis
        await redis.hset(cacheKey, {
            id: String(data.id),
            name: data.name,
            description: data.description || '',
            price: String(data.price),
            stock: String(data.stock),
            category: data.category || ''
        });
        await redis.expire(cacheKey, 120);
        console.log(`Cached key: ${cacheKey} as Hash for 120 seconds`);

        res.render('product-details', { data });

    }catch(err){
        res.status(500).json({error: 'Something went wrong', details: err.message});
    }
}
