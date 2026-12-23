const pool = require("../config/db");

//fetch paginated customers who have active Rx records + attach OD & OS rows
const getPaginatedRxRecords = async ({ limit = 10, offset = 0 }) => {
  const [countRows] = await pool.query(
    `SELECT COUNT(DISTINCT c.customer_id) AS total
     FROM customers c
     INNER JOIN rx_table r ON c.customer_id = r.customer_id AND r.status = 1`
  );
  const totalItems = countRows[0].total;

  const [customers] = await pool.query(
    `SELECT
      c.customer_id,
      CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
      MAX(r.updated_at) AS last_rx_update
    FROM customers c
    INNER JOIN rx_table r ON c.customer_id = r.customer_id AND r.status = 1
    GROUP BY c.customer_id, c.first_name, c.last_name
    ORDER BY last_rx_update DESC
    LIMIT ? OFFSET ?`,
    [Number(limit), Number(offset)]
  );

  if (customers.length === 0) {
    return { records: [], totalItems };
  }

  const customerIds = customers.map((c) => c.customer_id);
  const [rxRows] = await pool.query(
    `SELECT
      rx_id,
      customer_id,
      eye,
      sph,
      cyl,
      axis,
      \`add\`,
      pd,
      optometrist,
      \`usage\`,
      updated_at
    FROM rx_table
    WHERE customer_id IN (?) AND status = 1
    ORDER BY FIELD(eye, 'OD', 'OS')`,
    [customerIds]
  );

  const records = customers.map((customer) => ({
    ...customer,
    rx: rxRows.filter((row) => row.customer_id === customer.customer_id)
  }));

  return { records, totalItems };
};

//helper- Fetch active OD & OS rows for a single customer
const getCustomerRxById = async (customerId) => {
  const [rows] = await pool.query(
    `SELECT
      rx_id,
      customer_id,
      eye,
      sph,
      cyl,
      axis,
      \`add\`,
      pd,
      optometrist,
      \`usage\`,
      updated_at
    FROM rx_table
    WHERE customer_id = ? AND status = 1
    ORDER BY FIELD(eye, 'OD', 'OS')`,
    [customerId]
  );
  return rows;
};

//create(POST): Insert new od and os rows for a customer
const createCustomerRx = async ({
  customerId,
  eyes,
  optometrist,
  usage,
  createdBy
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const row of eyes) {
      await connection.query(
        `INSERT INTO rx_table (
          customer_id,
          eye,
          sph,
          cyl,
          axis,
          \`add\`,
          pd,
          optometrist,
          \`usage\`,
          status,
          created_by,
          updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          customerId,
          row.eye,
          row.sph ?? 0,
          row.cyl ?? 0,
          row.axis ?? 0,
          row.add ?? 0,
          row.pd ?? 0,
          optometrist || null,
          usage || "Single Vision Distance",
          createdBy,
          createdBy
        ]
      );
    }

    await connection.commit();
    return await getCustomerRxById(customerId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

//partial update(PATCH): Update only the changed fields on existing od/os rows
const updateCustomerRx = async ({
  customerId,
  eyes,
  optometrist,
  usage,
  updatedBy
}) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    //update top-level fields (optometrist and usage) across both eyes if sent
    const sharedFields = [];
    const sharedValues = [];

    //Checks if optometrist or usage was sent (!== undefined). 
    // If so, dynamically builds SET optometrist = ?, usage = ? and updates both OD and OS rows for that customer at once.
    if (optometrist !== undefined) {
      sharedFields.push("optometrist = ?");
      sharedValues.push(optometrist);
    }
    if (usage !== undefined) {
      sharedFields.push("`usage` = ?");
      sharedValues.push(usage);
    }

    if (sharedFields.length > 0) {
      sharedFields.push("updated_by = ?");
      sharedValues.push(updatedBy, customerId);

      //updates in both the rows (os and od)
      await connection.query(
        `UPDATE rx_table SET ${sharedFields.join(", ")} WHERE customer_id = ? AND status = 1`,
        sharedValues
      );
    }

    // Update specific eye columns (sph, cyl, axis, add, pd) only for the fields sent
    if (Array.isArray(eyes) && eyes.length > 0) {
      const ALLOWED_EYE_COLS = ["sph", "cyl", "axis", "add", "pd"];

      for (const row of eyes) {
        const eyeFields = [];
        const eyeValues = [];

        for (const col of ALLOWED_EYE_COLS) {
          if (row[col] !== undefined) {
            const colName = col === "add" ? "`add`" : col;    //add is reserved keyword in sql
            eyeFields.push(`${colName} = ?`);
            eyeValues.push(row[col]);
          }
        }

        if (eyeFields.length > 0) {
          eyeFields.push("updated_by = ?");
          eyeValues.push(updatedBy, customerId, row.eye);

          await connection.query(
            `UPDATE rx_table SET ${eyeFields.join(", ")} WHERE customer_id = ? AND eye = ? AND status = 1`,
            eyeValues
          );
        }
      }
    }

    await connection.commit();
    return await getCustomerRxById(customerId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getPaginatedRxRecords,
  getCustomerRxById,
  createCustomerRx,
  updateCustomerRx
};
