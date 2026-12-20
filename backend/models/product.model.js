import db from "../config/database.js";

// GET ALL PRODUCTS
export const getAllProducts = async () => {
  const [rows] = await db.execute(`
        SELECT
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.category_id,
            c.name AS category_name,
            p.created_at
        FROM products p
        LEFT JOIN categories c
            ON p.category_id = c.id
        ORDER BY p.created_at DESC
    `);

  return rows;
};

// GET ONE PRODUCT
export const getProductById = async (id) => {
  const [rows] = await db.execute(
    `
        SELECT
            p.id,
            p.name,
            p.description,
            p.price,
            p.stock,
            p.image_url,
            p.category_id,
            c.name AS category_name,
            p.created_at
        FROM products p
        LEFT JOIN categories c
            ON p.category_id = c.id
        WHERE p.id = ?
    `,
    [id],
  );

  return rows[0];
};

// CREATE PRODUCT
export const createProduct = async (product) => {
  const { category_id, name, description, price, stock, image_url } = product;

  const [result] = await db.execute(
    `
        INSERT INTO products
        (category_id, name, description, price, stock, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
    `,
    [category_id, name, description, price, stock, image_url],
  );

  return result.insertId;
};

// UPDATE PRODUCT
export const updateProduct = async (id, product) => {
  const { category_id, name, description, price, stock, image_url } = product;

  const [result] = await db.execute(
    `
        UPDATE products
        SET category_id = ?,
            name = ?,
            description = ?,
            price = ?,
            stock = ?,
            image_url = ?
        WHERE id = ?
    `,
    [category_id, name, description, price, stock, image_url, id],
  );

  return result.affectedRows;
};

// DELETE PRODUCT
export const deleteProduct = async (id) => {
  const [result] = await db.execute("DELETE FROM products WHERE id = ?", [id]);

  return result.affectedRows;
};

// Get only the id and stock of one product (used by cart and checkout rules).
export const getProductStock = async (id) => {
  const [rows] = await db.execute(
    "SELECT id, stock FROM products WHERE id = ?",
    [id],
  );

  return rows[0] || null;
};