import db from "../config/database.js";
import { limitSql } from "../utils/pagination.js";
import { escapeLike } from "../utils/sql.js";

const SORT_SQL = {
  newest: "p.created_at DESC, p.id DESC",
  price_asc: "p.price ASC, p.id DESC",
  price_desc: "p.price DESC, p.id DESC",
};

const buildWhere = ({ search, category } = {}) => {
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("p.name LIKE ?");
    params.push(`%${escapeLike(search)}%`);
  }

  if (category) {
    conditions.push("p.category_id = ?");
    params.push(category);
  }

  return {
    where: conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
};

export const getAllProducts = async (
  pagination = null,
  filters = {},
  sort = "newest",
) => {
  const { where, params } = buildWhere(filters);
  const orderBy = SORT_SQL[sort] ?? SORT_SQL.newest;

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
            ON p.category_id = c.id${where}
        ORDER BY ${orderBy}${limitSql(pagination)}
    `,
    params,
  );

  return rows;
};

export const countProducts = async (filters = {}) => {
  const { where, params } = buildWhere(filters);

  const [rows] = await db.execute(
    `SELECT COUNT(*) AS total FROM products p${where}`,
    params,
  );

  return rows[0].total;
};

export const countProductsUsingImage = async (imageUrl) => {
  const [rows] = await db.execute(
    "SELECT COUNT(*) AS total FROM products WHERE image_url = ?",
    [imageUrl],
  );

  return rows[0].total;
};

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

export const deleteProduct = async (id) => {
  const [result] = await db.execute("DELETE FROM products WHERE id = ?", [id]);

  return result.affectedRows;
};

export const getProductStock = async (id) => {
  const [rows] = await db.execute(
    "SELECT id, stock FROM products WHERE id = ?",
    [id],
  );

  return rows[0] || null;
};