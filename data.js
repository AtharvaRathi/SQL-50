// ═══════════════════════════════════════════════════════════════
//  SQL 50 COMPLETE DATA — PostgreSQL Focused
// ═══════════════════════════════════════════════════════════════

const CONCEPT_CARDS = [
  // ─────────────────── SELECT & FILTERING ───────────────────
  {
    id: "select-basic",
    category: "select",
    title: "SELECT Basics",
    icon: "📋",
    difficulty: "easy",
    summary: "Retrieve specific columns or all columns from a table.",
    syntax: `-- Select specific columns
SELECT col1, col2 FROM table_name;

-- Select all columns
SELECT * FROM table_name;

-- Select with alias
SELECT first_name AS name,
       salary * 12 AS annual_salary
FROM employees;`,
    keyPoints: [
      "SELECT is evaluated 5th in execution order",
      "Use aliases with AS for readability",
      "Avoid SELECT * in production — specify columns",
      "Expressions & calculations can go in SELECT"
    ],
    problems: [1757, 584, 595, 1148, 1683]
  },
  {
    id: "where-clause",
    category: "select",
    title: "WHERE Clause",
    icon: "🔍",
    difficulty: "easy",
    summary: "Filter rows based on conditions before grouping.",
    syntax: `-- Basic comparison
SELECT * FROM products WHERE price > 100;

-- Multiple conditions
SELECT * FROM users
WHERE age >= 18 AND country = 'US';

-- IN operator
SELECT * FROM orders
WHERE status IN ('pending', 'shipped');

-- BETWEEN (inclusive on both ends)
SELECT * FROM events
WHERE event_date BETWEEN '2024-01-01' AND '2024-12-31';

-- LIKE pattern matching
SELECT * FROM users
WHERE name LIKE 'A%';       -- starts with A
-- name LIKE '%son'          -- ends with 'son'
-- name LIKE '_a%'           -- 2nd char is 'a'
-- name ILIKE '%john%'       -- case-insensitive (PG only)

-- IS NULL / IS NOT NULL
SELECT * FROM users WHERE email IS NOT NULL;`,
    keyPoints: [
      "WHERE runs BEFORE GROUP BY — no aggregates allowed here",
      "Use IS NULL, not = NULL (NULL is not a value)",
      "ILIKE is PostgreSQL-specific case-insensitive LIKE",
      "BETWEEN is inclusive on both ends",
      "Can combine with AND, OR, NOT"
    ],
    problems: [1757, 584, 595, 1148, 1683]
  },
  {
    id: "distinct",
    category: "select",
    title: "DISTINCT",
    icon: "🎯",
    difficulty: "easy",
    summary: "Remove duplicate rows from results.",
    syntax: `-- Remove duplicate values
SELECT DISTINCT city FROM customers;

-- Distinct combination of columns
SELECT DISTINCT city, country FROM customers;

-- Count distinct values
SELECT COUNT(DISTINCT category) FROM products;`,
    keyPoints: [
      "DISTINCT applies to entire row, not just one column",
      "DISTINCT runs after SELECT in execution order",
      "COUNT(DISTINCT col) counts unique non-NULL values",
      "Can be expensive on large datasets"
    ],
    problems: [1757]
  },
  // ─────────────────── JOINS ───────────────────
  {
    id: "inner-join",
    category: "joins",
    title: "INNER JOIN",
    icon: "🔗",
    difficulty: "easy",
    summary: "Returns only matching rows from both tables.",
    syntax: `-- Basic INNER JOIN
SELECT e.name, d.department_name
FROM employees e
INNER JOIN departments d
    ON e.dept_id = d.id;

-- Multiple joins
SELECT o.id, c.name, p.product_name
FROM orders o
INNER JOIN customers c ON o.customer_id = c.id
INNER JOIN products p ON o.product_id = p.id;

-- Join with extra conditions
SELECT *
FROM orders o
INNER JOIN products p
    ON o.product_id = p.id
    AND p.category = 'Electronics';`,
    keyPoints: [
      "Only returns rows that have matches in BOTH tables",
      "Non-matching rows are excluded from results",
      "Most common join type — INNER is optional keyword",
      "Order of tables doesn't matter for result"
    ],
    problems: [1378, 1068, 1581, 197, 577, 570, 1934, 1280, 1661]
  },
  {
    id: "left-join",
    category: "joins",
    title: "LEFT JOIN",
    icon: "⬅️",
    difficulty: "easy",
    summary: "Returns ALL rows from left table, matched rows from right (NULL if no match).",
    syntax: `-- Basic LEFT JOIN
SELECT c.name, o.order_id, o.amount
FROM customers c
LEFT JOIN orders o
    ON c.id = o.customer_id;

-- Find unmatched rows (anti-join pattern)
SELECT c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;   -- customers with NO orders

-- Left join with aggregation
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.name;`,
    keyPoints: [
      "ALL rows from LEFT table are kept",
      "Right table columns are NULL if no match",
      "LEFT JOIN + WHERE right.col IS NULL = Anti-Join",
      "COUNT(right.col) correctly returns 0 for non-matches"
    ],
    problems: [1378, 1581, 577, 1280, 1661]
  },
  {
    id: "right-join",
    category: "joins",
    title: "RIGHT JOIN",
    icon: "➡️",
    difficulty: "easy",
    summary: "Returns ALL rows from right table, matched rows from left (NULL if no match).",
    syntax: `-- RIGHT JOIN (rarely used — can be rewritten as LEFT JOIN)
SELECT e.name, d.department_name
FROM employees e
RIGHT JOIN departments d
    ON e.dept_id = d.id;

-- Equivalent LEFT JOIN (preferred)
SELECT e.name, d.department_name
FROM departments d
LEFT JOIN employees e
    ON e.dept_id = d.id;`,
    keyPoints: [
      "Same as LEFT JOIN but reversed",
      "Any RIGHT JOIN can be rewritten as LEFT JOIN by swapping table order",
      "LEFT JOIN is preferred for readability",
      "Rarely needed in practice"
    ],
    problems: []
  },
  {
    id: "full-outer-join",
    category: "joins",
    title: "FULL OUTER JOIN",
    icon: "↔️",
    difficulty: "medium",
    summary: "Returns ALL rows from both tables, NULL where no match.",
    syntax: `-- FULL OUTER JOIN
SELECT s.name AS student, c.name AS course
FROM students s
FULL OUTER JOIN enrollments e ON s.id = e.student_id
FULL OUTER JOIN courses c ON e.course_id = c.id;

-- Find unmatched from either side
SELECT *
FROM table_a a
FULL OUTER JOIN table_b b ON a.id = b.id
WHERE a.id IS NULL OR b.id IS NULL;`,
    keyPoints: [
      "Returns all rows from BOTH tables",
      "NULL fills in where there's no match on either side",
      "Useful for finding mismatches between tables",
      "Supported in PostgreSQL (not in MySQL)"
    ],
    problems: []
  },
  {
    id: "cross-join",
    category: "joins",
    title: "CROSS JOIN",
    icon: "✖️",
    difficulty: "medium",
    summary: "Produces the Cartesian product — every row combined with every other row.",
    syntax: `-- CROSS JOIN (explicit)
SELECT s.name, e.exam
FROM students s
CROSS JOIN exams e;

-- Equivalent implicit cross join
SELECT s.name, e.exam
FROM students s, exams e;

-- Useful for generating all combinations
SELECT d.date, p.product_name
FROM dates d
CROSS JOIN products p;`,
    keyPoints: [
      "No ON condition needed",
      "Produces M × N rows (can be huge!)",
      "Useful for generating all combinations",
      "Used in Students and Examinations problem"
    ],
    problems: [1280]
  },
  {
    id: "self-join",
    category: "joins",
    title: "Self Join",
    icon: "🔄",
    difficulty: "medium",
    summary: "Join a table with itself — used for comparing rows within the same table.",
    syntax: `-- Find employees who earn more than their manager
SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Compare consecutive rows (e.g., rising temperature)
SELECT w2.id
FROM weather w1
JOIN weather w2
    ON w2.recordDate = w1.recordDate + INTERVAL '1 day'
WHERE w2.temperature > w1.temperature;

-- Find pairs
SELECT a.name, b.name
FROM students a
JOIN students b ON a.class = b.class AND a.id < b.id;`,
    keyPoints: [
      "Same table appears twice with different aliases",
      "Great for comparing rows, hierarchies, consecutive records",
      "Use a.id < b.id to avoid duplicate pairs",
      "Key pattern: Rising Temperature, Manager problems"
    ],
    problems: [197, 570]
  },
  // ─────────────────── AGGREGATE FUNCTIONS ───────────────────
  {
    id: "count",
    category: "aggregates",
    title: "COUNT",
    icon: "🔢",
    difficulty: "easy",
    summary: "Count rows or non-NULL values.",
    syntax: `-- Count all rows
SELECT COUNT(*) FROM orders;

-- Count non-NULL values
SELECT COUNT(email) FROM users;  -- excludes NULLs

-- Count distinct values
SELECT COUNT(DISTINCT category) FROM products;

-- Count with condition (PostgreSQL)
SELECT COUNT(*) FILTER (WHERE status = 'active') AS active_count
FROM users;`,
    keyPoints: [
      "COUNT(*) counts ALL rows including NULLs",
      "COUNT(column) counts only non-NULL values",
      "COUNT(DISTINCT col) counts unique non-NULL values",
      "FILTER clause is PostgreSQL-specific and very powerful"
    ],
    problems: [1581, 570, 1934, 1280, 1661, 596, 1084, 1211, 1174, 550, 1193, 1907]
  },
  {
    id: "sum-avg",
    category: "aggregates",
    title: "SUM & AVG",
    icon: "📊",
    difficulty: "easy",
    summary: "Calculate total and average of numeric columns.",
    syntax: `-- Sum of values
SELECT SUM(amount) AS total_revenue FROM orders;

-- Average value
SELECT AVG(salary) AS avg_salary FROM employees;

-- Rounded average
SELECT ROUND(AVG(price), 2) AS avg_price FROM products;

-- Conditional sum
SELECT
    SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END) AS credits,
    SUM(CASE WHEN type = 'debit' THEN amount ELSE 0 END) AS debits
FROM transactions;

-- AVG with FILTER (PostgreSQL)
SELECT AVG(score) FILTER (WHERE subject = 'math') AS math_avg
FROM grades;`,
    keyPoints: [
      "SUM and AVG ignore NULL values automatically",
      "Use ROUND() to control decimal places",
      "CASE inside SUM/AVG for conditional aggregation",
      "FILTER (WHERE ...) is PostgreSQL-specific shortcut"
    ],
    problems: [1251, 1075, 1633, 1211, 1174, 550]
  },
  {
    id: "min-max",
    category: "aggregates",
    title: "MIN & MAX",
    icon: "📏",
    difficulty: "easy",
    summary: "Find minimum and maximum values.",
    syntax: `-- Basic min/max
SELECT MIN(price) AS cheapest,
       MAX(price) AS expensive
FROM products;

-- Min/Max with dates
SELECT MIN(order_date) AS first_order,
       MAX(order_date) AS last_order
FROM orders;

-- Min/Max per group
SELECT category,
       MIN(price) AS min_price,
       MAX(price) AS max_price
FROM products
GROUP BY category;`,
    keyPoints: [
      "Works on numbers, strings, and dates",
      "Ignores NULL values",
      "For strings: MIN = alphabetically first, MAX = last",
      "For dates: MIN = earliest, MAX = latest"
    ],
    problems: [1084]
  },
  // ─────────────────── SORTING & GROUPING ───────────────────
  {
    id: "group-by",
    category: "sorting",
    title: "GROUP BY",
    icon: "📦",
    difficulty: "easy",
    summary: "Group rows that have the same values, typically used with aggregate functions.",
    syntax: `-- Basic GROUP BY
SELECT department, COUNT(*) AS emp_count
FROM employees
GROUP BY department;

-- Group by multiple columns
SELECT department, job_title, AVG(salary) AS avg_salary
FROM employees
GROUP BY department, job_title;

-- Group by expression
SELECT DATE_TRUNC('month', order_date) AS month,
       SUM(total) AS monthly_revenue
FROM orders
GROUP BY DATE_TRUNC('month', order_date);

-- Group by with alias (PostgreSQL allows positional)
SELECT DATE_TRUNC('month', order_date) AS month,
       SUM(total) AS revenue
FROM orders
GROUP BY 1;  -- refers to first SELECT expression`,
    keyPoints: [
      "Every non-aggregated column in SELECT must be in GROUP BY",
      "GROUP BY runs AFTER WHERE, BEFORE HAVING",
      "PostgreSQL allows GROUP BY with column position (GROUP BY 1)",
      "Can group by expressions and functions"
    ],
    problems: [596, 1084, 1141, 1070, 1633, 1211, 1174, 550, 1193, 1907]
  },
  {
    id: "having",
    category: "sorting",
    title: "HAVING",
    icon: "🔒",
    difficulty: "easy",
    summary: "Filter groups AFTER aggregation (WHERE is for rows, HAVING is for groups).",
    syntax: `-- Filter groups with HAVING
SELECT department, COUNT(*) AS emp_count
FROM employees
GROUP BY department
HAVING COUNT(*) >= 5;

-- WHERE + HAVING combined
SELECT department, AVG(salary) AS avg_salary
FROM employees
WHERE status = 'active'        -- filter rows first
GROUP BY department
HAVING AVG(salary) > 60000;    -- then filter groups

-- HAVING with multiple conditions
SELECT category, COUNT(*) AS cnt, AVG(price) AS avg_price
FROM products
GROUP BY category
HAVING COUNT(*) >= 3 AND AVG(price) < 100;`,
    keyPoints: [
      "WHERE filters rows BEFORE grouping",
      "HAVING filters groups AFTER aggregation",
      "HAVING can use aggregate functions (WHERE cannot)",
      "Use WHERE when possible — it's more efficient"
    ],
    problems: [570, 596, 1141]
  },
  {
    id: "order-by",
    category: "sorting",
    title: "ORDER BY",
    icon: "📶",
    difficulty: "easy",
    summary: "Sort results by one or more columns.",
    syntax: `-- Ascending (default)
SELECT * FROM products ORDER BY price;
SELECT * FROM products ORDER BY price ASC;

-- Descending
SELECT * FROM products ORDER BY price DESC;

-- Multiple columns
SELECT * FROM employees
ORDER BY department ASC, salary DESC;

-- Order by expression
SELECT name, salary * 12 AS annual
FROM employees
ORDER BY annual DESC;  -- can use alias

-- NULLS FIRST / NULLS LAST (PostgreSQL)
SELECT * FROM users
ORDER BY email NULLS LAST;  -- NULLs at the end`,
    keyPoints: [
      "ASC is default (ascending)",
      "Can use column aliases (ORDER BY runs after SELECT)",
      "NULLS FIRST / NULLS LAST is PostgreSQL-specific",
      "Can order by column position: ORDER BY 1, 2"
    ],
    problems: [1148, 596, 1084, 1070]
  },
  {
    id: "limit-offset",
    category: "sorting",
    title: "LIMIT & OFFSET",
    icon: "✂️",
    difficulty: "easy",
    summary: "Limit the number of rows returned and skip rows.",
    syntax: `-- Return first 10 rows
SELECT * FROM products ORDER BY price LIMIT 10;

-- Skip 20 rows, then return 10
SELECT * FROM products
ORDER BY price
LIMIT 10 OFFSET 20;

-- Top N per category (using window functions)
SELECT * FROM (
    SELECT *,
           ROW_NUMBER() OVER (PARTITION BY category ORDER BY sales DESC) AS rn
    FROM products
) sub
WHERE rn <= 3;`,
    keyPoints: [
      "LIMIT without ORDER BY gives unpredictable results",
      "OFFSET starts counting from 0",
      "PostgreSQL also supports FETCH FIRST N ROWS ONLY (SQL standard)",
      "For Top-N per group, use window functions instead"
    ],
    problems: [1084, 185]
  },
  // ─────────────────── ADVANCED SELECT & JOINS ───────────────────
  {
    id: "case-when",
    category: "advanced",
    title: "CASE WHEN",
    icon: "🔀",
    difficulty: "medium",
    summary: "Conditional logic in SQL — the IF/ELSE of SQL.",
    syntax: `-- Simple CASE
SELECT name,
    CASE grade
        WHEN 'A' THEN 'Excellent'
        WHEN 'B' THEN 'Good'
        WHEN 'C' THEN 'Average'
        ELSE 'Below Average'
    END AS performance
FROM students;

-- Searched CASE (more flexible)
SELECT name, salary,
    CASE
        WHEN salary >= 100000 THEN 'High'
        WHEN salary >= 50000 THEN 'Medium'
        ELSE 'Low'
    END AS salary_band
FROM employees;

-- CASE inside aggregation
SELECT
    COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_count,
    COUNT(CASE WHEN status = 'inactive' THEN 1 END) AS inactive_count
FROM users;

-- CASE for pivoting
SELECT product,
    SUM(CASE WHEN quarter = 'Q1' THEN revenue END) AS q1,
    SUM(CASE WHEN quarter = 'Q2' THEN revenue END) AS q2,
    SUM(CASE WHEN quarter = 'Q3' THEN revenue END) AS q3,
    SUM(CASE WHEN quarter = 'Q4' THEN revenue END) AS q4
FROM sales
GROUP BY product;`,
    keyPoints: [
      "CASE evaluates conditions in order — first match wins",
      "ELSE is optional (defaults to NULL)",
      "Can be used in SELECT, WHERE, ORDER BY, GROUP BY",
      "Great for pivoting rows into columns",
      "Use inside COUNT/SUM for conditional aggregation"
    ],
    problems: [1907, 1193, 626, 1795]
  },
  {
    id: "coalesce-nullif",
    category: "advanced",
    title: "COALESCE & NULLIF",
    icon: "🛡️",
    difficulty: "medium",
    summary: "Handle NULL values gracefully.",
    syntax: `-- COALESCE: returns first non-NULL value
SELECT COALESCE(nickname, first_name, 'Anonymous') AS display_name
FROM users;

-- Common: replace NULL with a default
SELECT name, COALESCE(email, 'N/A') AS email
FROM contacts;

-- NULLIF: returns NULL if two values are equal
SELECT NULLIF(a, b) FROM data;  -- returns NULL if a = b

-- Avoid division by zero
SELECT total / NULLIF(count, 0) AS average FROM stats;
-- If count is 0, NULLIF returns NULL, so result is NULL instead of error`,
    keyPoints: [
      "COALESCE takes any number of arguments",
      "Returns the FIRST non-NULL value",
      "NULLIF(a, b) returns NULL if a = b, otherwise returns a",
      "NULLIF is great for avoiding division by zero"
    ],
    problems: [584, 1193]
  },
  {
    id: "union",
    category: "advanced",
    title: "UNION & UNION ALL",
    icon: "⊕",
    difficulty: "medium",
    summary: "Combine results from multiple queries vertically.",
    syntax: `-- UNION (removes duplicates)
SELECT city FROM customers
UNION
SELECT city FROM suppliers;

-- UNION ALL (keeps duplicates — faster)
SELECT name, 'customer' AS type FROM customers
UNION ALL
SELECT name, 'supplier' AS type FROM suppliers;

-- UNION with ORDER BY (applies to final result)
SELECT name, score FROM exam_a
UNION ALL
SELECT name, score FROM exam_b
ORDER BY score DESC;`,
    keyPoints: [
      "UNION removes duplicates (slower)",
      "UNION ALL keeps all rows (faster)",
      "Both queries must have same number of columns",
      "Column names come from the FIRST query",
      "ORDER BY applies to the final combined result"
    ],
    problems: [1907, 1795]
  },
  // ─────────────────── SUBQUERIES & CTEs ───────────────────
  {
    id: "subquery-where",
    category: "subqueries",
    title: "Subqueries in WHERE",
    icon: "🎯",
    difficulty: "medium",
    summary: "Use a query inside WHERE to filter based on another query's results.",
    syntax: `-- Scalar subquery (returns single value)
SELECT * FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- IN subquery (returns a list)
SELECT * FROM products
WHERE category_id IN (
    SELECT id FROM categories WHERE name LIKE 'E%'
);

-- NOT IN subquery (watch out for NULLs!)
SELECT * FROM customers
WHERE id NOT IN (
    SELECT customer_id FROM orders
    WHERE customer_id IS NOT NULL  -- IMPORTANT!
);

-- EXISTS subquery (usually faster than IN)
SELECT * FROM customers c
WHERE EXISTS (
    SELECT 1 FROM orders o
    WHERE o.customer_id = c.id
);

-- NOT EXISTS (safe alternative to NOT IN)
SELECT * FROM customers c
WHERE NOT EXISTS (
    SELECT 1 FROM orders o
    WHERE o.customer_id = c.id
);`,
    keyPoints: [
      "Scalar subquery must return exactly 1 value",
      "NOT IN fails if subquery returns any NULL — use NOT EXISTS instead!",
      "EXISTS just checks for existence (SELECT 1 is sufficient)",
      "Correlated subquery: references outer query (runs per row)",
      "Non-correlated subquery: independent (runs once)"
    ],
    problems: [1978, 626, 1341, 1321, 185, 602]
  },
  {
    id: "subquery-from",
    category: "subqueries",
    title: "Subqueries in FROM",
    icon: "📦",
    difficulty: "medium",
    summary: "Use a subquery as a derived table (temporary table in FROM clause).",
    syntax: `-- Derived table
SELECT dept, avg_sal
FROM (
    SELECT department AS dept, AVG(salary) AS avg_sal
    FROM employees
    GROUP BY department
) dept_stats
WHERE avg_sal > 60000;

-- Must have an alias in PostgreSQL
SELECT * FROM (
    SELECT id, name, salary,
           RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
) ranked
WHERE rnk <= 5;`,
    keyPoints: [
      "Subquery in FROM MUST have an alias in PostgreSQL",
      "Acts like a temporary table",
      "Can reference its columns in the outer query",
      "Alternative: use CTEs for better readability"
    ],
    problems: [185, 550, 1174]
  },
  {
    id: "cte",
    category: "subqueries",
    title: "CTEs (WITH clause)",
    icon: "🏗️",
    difficulty: "medium",
    summary: "Common Table Expressions — named temporary result sets for cleaner queries.",
    syntax: `-- Basic CTE
WITH high_earners AS (
    SELECT * FROM employees WHERE salary > 100000
)
SELECT department, COUNT(*) AS count
FROM high_earners
GROUP BY department;

-- Multiple CTEs
WITH
active_users AS (
    SELECT * FROM users WHERE status = 'active'
),
user_orders AS (
    SELECT user_id, COUNT(*) AS order_count
    FROM orders
    GROUP BY user_id
)
SELECT au.name, COALESCE(uo.order_count, 0) AS orders
FROM active_users au
LEFT JOIN user_orders uo ON au.id = uo.user_id;

-- Recursive CTE (for hierarchical data)
WITH RECURSIVE subordinates AS (
    -- Base case: the CEO
    SELECT id, name, manager_id, 1 AS level
    FROM employees
    WHERE manager_id IS NULL

    UNION ALL

    -- Recursive case: employees under each manager
    SELECT e.id, e.name, e.manager_id, s.level + 1
    FROM employees e
    JOIN subordinates s ON e.manager_id = s.id
)
SELECT * FROM subordinates;`,
    keyPoints: [
      "CTEs are defined with WITH ... AS",
      "Multiple CTEs separated by commas",
      "Much more readable than nested subqueries",
      "Recursive CTEs for trees/hierarchies",
      "In PostgreSQL, CTEs are optimization fences before v12"
    ],
    problems: [1907, 185, 1341, 1321]
  },
  // ─────────────────── STRING FUNCTIONS ───────────────────
  {
    id: "string-functions",
    category: "strings",
    title: "String Functions",
    icon: "📝",
    difficulty: "medium",
    summary: "Manipulate and transform text data.",
    syntax: `-- Length
SELECT LENGTH('Hello');              -- 5
SELECT CHAR_LENGTH('Hello');         -- 5

-- Case conversion
SELECT UPPER('hello');               -- HELLO
SELECT LOWER('HELLO');               -- hello
SELECT INITCAP('hello world');       -- Hello World

-- Substring
SELECT SUBSTRING('PostgreSQL' FROM 1 FOR 4);   -- Post
SELECT SUBSTR('PostgreSQL', 1, 4);              -- Post
SELECT LEFT('PostgreSQL', 4);                   -- Post
SELECT RIGHT('PostgreSQL', 3);                  -- SQL

-- Trim whitespace
SELECT TRIM('  hello  ');            -- 'hello'
SELECT LTRIM('  hello');             -- 'hello'
SELECT RTRIM('hello  ');             -- 'hello'

-- Replace
SELECT REPLACE('Hello World', 'World', 'SQL');  -- Hello SQL

-- Concatenation
SELECT 'Hello' || ' ' || 'World';               -- Hello World
SELECT CONCAT('Hello', ' ', 'World');            -- Hello World
SELECT CONCAT_WS(', ', 'a', 'b', 'c');          -- a, b, c

-- Position / Locate
SELECT POSITION('SQL' IN 'PostgreSQL');          -- 8

-- Padding
SELECT LPAD('42', 5, '0');           -- 00042
SELECT RPAD('hi', 5, '.');          -- hi...`,
    keyPoints: [
      "|| is the PostgreSQL concatenation operator",
      "CONCAT handles NULLs (returns non-NULL parts), || doesn't",
      "INITCAP is PostgreSQL-specific",
      "Use SUBSTRING or SUBSTR for extracting parts",
      "LPAD/RPAD useful for formatting numbers"
    ],
    problems: [1667, 1484, 176, 1327]
  },
  {
    id: "regex",
    category: "strings",
    title: "Pattern Matching & Regex",
    icon: "🔎",
    difficulty: "medium",
    summary: "Advanced pattern matching with LIKE, SIMILAR TO, and POSIX regex.",
    syntax: `-- LIKE (basic pattern matching)
SELECT * FROM users WHERE name LIKE 'A%';    -- starts with A
SELECT * FROM users WHERE name LIKE '%son';  -- ends with son
SELECT * FROM users WHERE name LIKE '_a%';   -- 2nd char is a
SELECT * FROM users WHERE name LIKE '%john%'; -- contains john

-- ILIKE (case-insensitive LIKE — PostgreSQL only)
SELECT * FROM users WHERE name ILIKE '%john%';

-- SIMILAR TO (SQL standard regex-like)
SELECT * FROM users
WHERE phone SIMILAR TO '[0-9]{3}-[0-9]{4}';

-- POSIX regex (PostgreSQL native — most powerful)
SELECT * FROM users WHERE name ~ '^A';        -- starts with A
SELECT * FROM users WHERE name ~* '^a';       -- case insensitive
SELECT * FROM users WHERE name !~ '^A';       -- NOT matching

-- Extract with regex
SELECT SUBSTRING('Price: $42.99' FROM '[0-9]+\\.[0-9]+');  -- 42.99
SELECT (REGEXP_MATCHES('abc123def456', '[0-9]+', 'g'));    -- {123}, {456}

-- Common patterns
-- Email:    ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$'
-- Phone:    ~ '^\\+?[0-9\\-\\s]+$'
-- Digits:   ~ '^[0-9]+$'`,
    keyPoints: [
      "LIKE: % = any chars, _ = single char",
      "ILIKE: case-insensitive LIKE (PostgreSQL only)",
      "~ : POSIX regex match (case-sensitive)",
      "~* : POSIX regex match (case-insensitive)",
      "!~ and !~* : negated regex matches"
    ],
    problems: [1683, 1667]
  },
  // ─────────────────── WINDOW FUNCTIONS ───────────────────
  {
    id: "window-basics",
    category: "window",
    title: "Window Functions Basics",
    icon: "🪟",
    difficulty: "medium",
    summary: "Perform calculations across rows related to current row WITHOUT collapsing them.",
    syntax: `-- Basic window function syntax
SELECT name, department, salary,
    AVG(salary) OVER () AS company_avg,
    AVG(salary) OVER (PARTITION BY department) AS dept_avg,
    salary - AVG(salary) OVER (PARTITION BY department) AS diff_from_dept_avg
FROM employees;

-- Window function anatomy:
-- function_name() OVER (
--     PARTITION BY col1, col2     -- like GROUP BY but doesn't collapse
--     ORDER BY col3               -- ordering within partition
--     ROWS/RANGE frame_clause     -- which rows to include
-- )

-- Running total
SELECT date, amount,
    SUM(amount) OVER (ORDER BY date) AS running_total
FROM transactions;

-- Moving average (last 3 rows)
SELECT date, price,
    AVG(price) OVER (
        ORDER BY date
        ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ) AS moving_avg_3
FROM stock_prices;`,
    keyPoints: [
      "Window functions DON'T collapse rows (unlike GROUP BY)",
      "OVER() = entire table as one partition",
      "PARTITION BY = divide into groups",
      "ORDER BY in OVER = defines row ordering for calculations",
      "Can use multiple different windows in same SELECT"
    ],
    problems: [185, 550, 1341, 1321]
  },
  {
    id: "rank-functions",
    category: "window",
    title: "ROW_NUMBER, RANK, DENSE_RANK",
    icon: "🏆",
    difficulty: "medium",
    summary: "Assign ranking numbers to rows within partitions.",
    syntax: `-- ROW_NUMBER: unique sequential numbers (no ties)
-- RANK: same rank for ties, skips numbers
-- DENSE_RANK: same rank for ties, NO skips

-- Example data: salaries = 100, 100, 90, 80
-- ROW_NUMBER: 1, 2, 3, 4
-- RANK:       1, 1, 3, 4    (skips 2)
-- DENSE_RANK: 1, 1, 2, 3    (no skip)

SELECT name, salary,
    ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
    RANK()       OVER (ORDER BY salary DESC) AS rnk,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM employees;

-- Top 3 per department
SELECT * FROM (
    SELECT name, department, salary,
        DENSE_RANK() OVER (
            PARTITION BY department
            ORDER BY salary DESC
        ) AS rnk
    FROM employees
) ranked
WHERE rnk <= 3;

-- Use NAMED WINDOW for cleaner code
SELECT name, salary,
    ROW_NUMBER() OVER w AS row_num,
    RANK()       OVER w AS rnk
FROM employees
WINDOW w AS (ORDER BY salary DESC);`,
    keyPoints: [
      "ROW_NUMBER: always unique (1,2,3,4...)",
      "RANK: ties get same rank, then skip (1,1,3,4...)",
      "DENSE_RANK: ties get same rank, no skip (1,1,2,3...)",
      "For 'Top N per group' use DENSE_RANK or ROW_NUMBER",
      "WINDOW clause (PostgreSQL) avoids repeating OVER definitions"
    ],
    problems: [185, 176]
  },
  {
    id: "lead-lag",
    category: "window",
    title: "LEAD & LAG",
    icon: "↕️",
    difficulty: "medium",
    summary: "Access data from the next or previous row without self-join.",
    syntax: `-- LAG: access PREVIOUS row
SELECT date, temperature,
    LAG(temperature) OVER (ORDER BY date) AS prev_temp,
    temperature - LAG(temperature) OVER (ORDER BY date) AS temp_change
FROM weather;

-- LEAD: access NEXT row
SELECT date, price,
    LEAD(price) OVER (ORDER BY date) AS next_price,
    LEAD(price, 2) OVER (ORDER BY date) AS price_2_days_later
FROM stock_prices;

-- With default value (instead of NULL)
SELECT date, price,
    LAG(price, 1, 0) OVER (ORDER BY date) AS prev_price
FROM stock_prices;

-- Detect consecutive changes
SELECT id, status,
    CASE
        WHEN status = LAG(status) OVER (ORDER BY id)
        THEN 'Same'
        ELSE 'Changed'
    END AS change_flag
FROM events;`,
    keyPoints: [
      "LAG(col, N, default): look back N rows",
      "LEAD(col, N, default): look ahead N rows",
      "Default offset is 1, default value is NULL",
      "Great alternative to self-joins for consecutive row comparison",
      "Key for: Rising Temperature, consecutive sequences"
    ],
    problems: [197, 550]
  },
  {
    id: "ntile-percent",
    category: "window",
    title: "Other Window Functions",
    icon: "📊",
    difficulty: "medium",
    summary: "NTILE, FIRST_VALUE, LAST_VALUE, NTH_VALUE — advanced window functions.",
    syntax: `-- NTILE: divide into N equal groups
SELECT name, salary,
    NTILE(4) OVER (ORDER BY salary DESC) AS quartile
FROM employees;

-- FIRST_VALUE / LAST_VALUE
SELECT name, department, salary,
    FIRST_VALUE(name) OVER (
        PARTITION BY department ORDER BY salary DESC
    ) AS highest_paid
FROM employees;

-- LAST_VALUE (needs frame clause!)
SELECT name, department, salary,
    LAST_VALUE(name) OVER (
        PARTITION BY department ORDER BY salary DESC
        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
    ) AS lowest_paid
FROM employees;

-- NTH_VALUE
SELECT name, salary,
    NTH_VALUE(name, 2) OVER (ORDER BY salary DESC) AS second_highest
FROM employees;

-- PERCENT_RANK and CUME_DIST
SELECT name, salary,
    ROUND(PERCENT_RANK() OVER (ORDER BY salary)::numeric, 2) AS pct_rank,
    ROUND(CUME_DIST() OVER (ORDER BY salary)::numeric, 2) AS cum_dist
FROM employees;`,
    keyPoints: [
      "NTILE(n): splits rows into n roughly equal buckets",
      "FIRST_VALUE: first value in window frame",
      "LAST_VALUE: needs explicit frame clause to work correctly!",
      "Default frame: ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
      "PERCENT_RANK: (rank - 1) / (total - 1)"
    ],
    problems: []
  },
  // ─────────────────── DATE & TIME ───────────────────
  {
    id: "date-functions",
    category: "datetime",
    title: "Date & Time Functions",
    icon: "📅",
    difficulty: "medium",
    summary: "Work with dates, timestamps, and intervals in PostgreSQL.",
    syntax: `-- Current date/time
SELECT CURRENT_DATE;                    -- 2024-01-15
SELECT CURRENT_TIMESTAMP;              -- 2024-01-15 10:30:00+00
SELECT NOW();                          -- same as CURRENT_TIMESTAMP

-- Extract parts
SELECT EXTRACT(YEAR FROM '2024-01-15'::date);     -- 2024
SELECT EXTRACT(MONTH FROM '2024-01-15'::date);    -- 1
SELECT EXTRACT(DOW FROM '2024-01-15'::date);      -- 1 (Monday)
SELECT DATE_PART('year', '2024-01-15'::date);     -- 2024

-- Date truncation
SELECT DATE_TRUNC('month', '2024-01-15'::date);   -- 2024-01-01
SELECT DATE_TRUNC('year', '2024-03-15'::date);    -- 2024-01-01

-- Date arithmetic
SELECT '2024-01-15'::date + INTERVAL '30 days';   -- 2024-02-14
SELECT '2024-01-15'::date - INTERVAL '1 month';   -- 2023-12-15
SELECT '2024-01-15'::date + 7;                     -- 2024-01-22 (add days)

-- Difference between dates
SELECT '2024-01-15'::date - '2024-01-01'::date;   -- 14 (integer days)
SELECT AGE('2024-01-15'::date, '2023-06-15'::date); -- 7 mons

-- Formatting
SELECT TO_CHAR(NOW(), 'YYYY-MM-DD');               -- 2024-01-15
SELECT TO_CHAR(NOW(), 'Day, DD Month YYYY');       -- Monday, 15 January 2024
SELECT TO_DATE('15/01/2024', 'DD/MM/YYYY');        -- 2024-01-15

-- Generate date series
SELECT generate_series(
    '2024-01-01'::date,
    '2024-01-31'::date,
    '1 day'::interval
) AS date;`,
    keyPoints: [
      "Use ::date or CAST for type conversion",
      "DATE_TRUNC truncates to start of period",
      "EXTRACT/DATE_PART gets a component (year, month, day, etc.)",
      "date - date gives integer days in PostgreSQL",
      "INTERVAL for adding/subtracting time periods",
      "generate_series creates date ranges"
    ],
    problems: [197, 1141, 550, 1321, 1667, 1484]
  },
  {
    id: "date-comparisons",
    category: "datetime",
    title: "Date Comparisons & Filters",
    icon: "⏰",
    difficulty: "easy",
    summary: "Common patterns for filtering and comparing dates.",
    syntax: `-- Filter by date range
SELECT * FROM orders
WHERE order_date BETWEEN '2024-01-01' AND '2024-12-31';

-- Last 30 days
SELECT * FROM activity
WHERE activity_date >= CURRENT_DATE - INTERVAL '30 days';

-- Same month
SELECT * FROM orders
WHERE DATE_TRUNC('month', order_date) = DATE_TRUNC('month', CURRENT_DATE);

-- Compare consecutive dates (common in SQL 50)
SELECT w2.id
FROM weather w1
JOIN weather w2
    ON w2.recordDate = w1.recordDate + INTERVAL '1 day'
WHERE w2.temperature > w1.temperature;

-- DATEDIFF equivalent in PostgreSQL
-- MySQL: DATEDIFF(date1, date2)
-- PostgreSQL: date1 - date2  (returns integer days)
SELECT ('2024-01-15'::date - '2024-01-01'::date) AS diff_days; -- 14`,
    keyPoints: [
      "PostgreSQL: date1 - date2 gives integer days",
      "No DATEDIFF function in PostgreSQL — just subtract dates",
      "Use INTERVAL for relative date math",
      "BETWEEN is inclusive on both sides",
      "For consecutive day comparison, use + INTERVAL '1 day'"
    ],
    problems: [197, 1141, 550]
  },
  // ─────────────────── NULL HANDLING ───────────────────
  {
    id: "null-handling",
    category: "nulls",
    title: "NULL Handling",
    icon: "⚠️",
    difficulty: "easy",
    summary: "NULL is not a value — it's the absence of a value. Understanding NULLs is critical.",
    syntax: `-- Check for NULL
SELECT * FROM users WHERE email IS NULL;
SELECT * FROM users WHERE email IS NOT NULL;

-- WRONG: these will never work!
-- SELECT * FROM users WHERE email = NULL;    ← always false
-- SELECT * FROM users WHERE email != NULL;   ← always false

-- NULL in comparisons
SELECT NULL = NULL;        -- NULL (not TRUE!)
SELECT NULL <> NULL;       -- NULL (not TRUE!)
SELECT NULL > 5;           -- NULL
SELECT NULL AND TRUE;      -- NULL
SELECT NULL OR TRUE;       -- TRUE (special case!)

-- Aggregates ignore NULLs
SELECT AVG(salary) FROM employees;  -- NULLs excluded from average

-- COALESCE: replace NULL with default
SELECT COALESCE(phone, email, 'No contact') FROM users;

-- NULL-safe comparison
SELECT * FROM t WHERE col IS DISTINCT FROM 'value'; -- treats NULL as a value
SELECT * FROM t WHERE col IS NOT DISTINCT FROM NULL; -- same as IS NULL`,
    keyPoints: [
      "NULL = NULL is NULL, not TRUE!",
      "Use IS NULL / IS NOT NULL, never = NULL",
      "Aggregates (SUM, AVG, etc.) ignore NULLs",
      "COUNT(*) counts NULLs, COUNT(col) doesn't",
      "NOT IN with NULLs gives unexpected results — use NOT EXISTS",
      "IS DISTINCT FROM is PostgreSQL's NULL-safe comparison"
    ],
    problems: [584, 577, 1280, 1978]
  },
  // ─────────────────── MORE CONCEPTS ───────────────────
  {
    id: "type-casting",
    category: "advanced",
    title: "Type Casting",
    icon: "🔄",
    difficulty: "medium",
    summary: "Convert between data types in PostgreSQL.",
    syntax: `-- PostgreSQL cast syntax (preferred)
SELECT '42'::integer;
SELECT '3.14'::numeric;
SELECT 42::text;
SELECT '2024-01-15'::date;
SELECT '10:30:00'::time;

-- Standard CAST
SELECT CAST('42' AS integer);
SELECT CAST(price AS numeric(10,2));

-- Common casts for SQL 50
SELECT ROUND(AVG(salary)::numeric, 2) FROM employees;
-- numeric cast needed for ROUND with decimal places

-- Division: force decimal result
SELECT 10 / 3;                -- 3 (integer division!)
SELECT 10::numeric / 3;       -- 3.333... (decimal)
SELECT 10 / 3.0;              -- 3.333... (automatic)
SELECT ROUND(10.0 / 3, 2);    -- 3.33`,
    keyPoints: [
      ":: is PostgreSQL's cast operator (preferred over CAST)",
      "Integer / Integer = Integer in PostgreSQL (no decimals!)",
      "ROUND(value, N) requires numeric type in PostgreSQL",
      "Cast one operand to numeric for decimal division",
      "Common: ::numeric, ::text, ::date, ::integer"
    ],
    problems: [1211, 1174, 1193, 1661]
  },
  {
    id: "exists-in",
    category: "subqueries",
    title: "EXISTS vs IN",
    icon: "⚡",
    difficulty: "medium",
    summary: "Two ways to check for related data — knowing when to use which is key.",
    syntax: `-- IN: check if value is in a list
SELECT * FROM employees
WHERE department_id IN (
    SELECT id FROM departments WHERE location = 'NYC'
);

-- EXISTS: check if correlated rows exist
SELECT * FROM employees e
WHERE EXISTS (
    SELECT 1 FROM departments d
    WHERE d.id = e.department_id AND d.location = 'NYC'
);

-- NOT IN (DANGEROUS with NULLs!)
SELECT * FROM employees
WHERE department_id NOT IN (
    SELECT id FROM departments  -- if ANY id is NULL → empty result!
);

-- NOT EXISTS (NULL-safe alternative ✅)
SELECT * FROM employees e
WHERE NOT EXISTS (
    SELECT 1 FROM departments d
    WHERE d.id = e.department_id
);

-- ANY / ALL (PostgreSQL)
SELECT * FROM products
WHERE price > ANY (SELECT price FROM competitor_products);
SELECT * FROM products
WHERE price > ALL (SELECT price FROM competitor_products);`,
    keyPoints: [
      "NOT IN fails silently if subquery has NULLs!",
      "NOT EXISTS is always NULL-safe — prefer it",
      "EXISTS short-circuits (stops at first match = faster)",
      "IN is simpler for small fixed lists",
      "ANY = at least one matches, ALL = every one matches"
    ],
    problems: [1978, 1341, 1321]
  },
  {
    id: "string-agg-array",
    category: "aggregates",
    title: "STRING_AGG & Array Agg",
    icon: "🔗",
    difficulty: "medium",
    summary: "Concatenate values from multiple rows into a single string or array.",
    syntax: `-- STRING_AGG: concatenate strings with separator
SELECT department,
    STRING_AGG(name, ', ' ORDER BY name) AS employees
FROM employees
GROUP BY department;
-- Result: 'Engineering' | 'Alice, Bob, Charlie'

-- ARRAY_AGG: collect values into an array
SELECT department,
    ARRAY_AGG(name ORDER BY name) AS emp_names
FROM employees
GROUP BY department;
-- Result: 'Engineering' | {Alice,Bob,Charlie}

-- GROUP_CONCAT equivalent (MySQL → PostgreSQL)
-- MySQL:      GROUP_CONCAT(name SEPARATOR ', ')
-- PostgreSQL: STRING_AGG(name, ', ')

-- With DISTINCT
SELECT STRING_AGG(DISTINCT category, ', ') FROM products;`,
    keyPoints: [
      "STRING_AGG is PostgreSQL's GROUP_CONCAT equivalent",
      "Can include ORDER BY inside the function",
      "ARRAY_AGG creates a PostgreSQL array",
      "Both ignore NULL values by default",
      "Use DISTINCT to remove duplicates before aggregation"
    ],
    problems: [1484]
  },
  {
    id: "delete-update",
    category: "advanced",
    title: "DELETE & UPDATE",
    icon: "🗑️",
    difficulty: "medium",
    summary: "Modify and remove data — sometimes needed in SQL 50 problems.",
    syntax: `-- DELETE with condition
DELETE FROM logs WHERE created_at < '2023-01-01';

-- DELETE duplicates (keep one row)
DELETE FROM person
WHERE id NOT IN (
    SELECT MIN(id) FROM person GROUP BY email
);

-- DELETE using subquery
DELETE FROM employees
WHERE department_id IN (
    SELECT id FROM departments WHERE status = 'closed'
);

-- UPDATE
UPDATE employees SET salary = salary * 1.1 WHERE rating = 'A';

-- UPDATE with CASE
UPDATE salary
SET sex = CASE
    WHEN sex = 'm' THEN 'f'
    WHEN sex = 'f' THEN 'm'
END;`,
    keyPoints: [
      "DELETE FROM (not just DELETE)",
      "Always use WHERE to avoid deleting all rows!",
      "Common problem: Delete Duplicate Emails (LC 196)",
      "UPDATE + CASE for swap/toggle operations",
      "Swap Salary problem uses UPDATE with CASE"
    ],
    problems: [196, 627]
  },
  {
    id: "boolean-logic",
    category: "select",
    title: "Boolean & Logical Operators",
    icon: "⚙️",
    difficulty: "easy",
    summary: "Combine conditions with AND, OR, NOT and understand three-valued logic.",
    syntax: `-- AND: both must be true
SELECT * FROM users WHERE age >= 18 AND country = 'US';

-- OR: at least one must be true
SELECT * FROM users WHERE country = 'US' OR country = 'UK';

-- NOT: negate a condition
SELECT * FROM users WHERE NOT country = 'US';
SELECT * FROM users WHERE country != 'US';  -- equivalent
SELECT * FROM users WHERE country <> 'US';  -- also equivalent

-- Operator precedence: NOT > AND > OR
-- Always use parentheses to be clear!
SELECT * FROM products
WHERE (category = 'A' OR category = 'B')
  AND price > 100;  -- without parens, AND binds first!

-- Three-valued logic with NULL
-- TRUE AND NULL  → NULL
-- FALSE AND NULL → FALSE
-- TRUE OR NULL   → TRUE
-- FALSE OR NULL  → NULL
-- NOT NULL       → NULL`,
    keyPoints: [
      "Precedence: NOT → AND → OR",
      "Use parentheses to make logic clear",
      "!= and <> are equivalent (both mean 'not equal')",
      "NULL makes logic three-valued (TRUE, FALSE, NULL)",
      "Use COALESCE to handle NULLs in boolean logic"
    ],
    problems: [1757, 584, 595, 1683]
  }
];

// ═══════════════════════════════════════════════════════════════
//  PATTERNS DATA
// ═══════════════════════════════════════════════════════════════

const PATTERNS = [
  {
    id: "anti-join",
    title: "Anti-Join Pattern",
    icon: "🚫",
    description: "Find rows in table A that have NO matching rows in table B.",
    template: `-- Method 1: LEFT JOIN + IS NULL (most common)
SELECT a.*
FROM table_a a
LEFT JOIN table_b b ON a.id = b.a_id
WHERE b.id IS NULL;

-- Method 2: NOT EXISTS (NULL-safe)
SELECT a.*
FROM table_a a
WHERE NOT EXISTS (
    SELECT 1 FROM table_b b WHERE b.a_id = a.id
);

-- Method 3: NOT IN (watch for NULLs!)
SELECT * FROM table_a
WHERE id NOT IN (SELECT a_id FROM table_b WHERE a_id IS NOT NULL);`,
    usedIn: ["Customers Who Never Order", "Customer Who Visited but Did Not Make Any Transactions", "Employees Whose Manager Left the Company"],
    tip: "Prefer LEFT JOIN + IS NULL or NOT EXISTS. Avoid NOT IN unless you're sure there are no NULLs."
  },
  {
    id: "top-n-per-group",
    title: "Top N Per Group",
    icon: "🏅",
    description: "Find the top N rows within each category/group.",
    template: `-- Step 1: Assign ranks within each group
-- Step 2: Filter by rank

SELECT * FROM (
    SELECT *,
        DENSE_RANK() OVER (
            PARTITION BY group_column
            ORDER BY value_column DESC
        ) AS rnk
    FROM your_table
) ranked
WHERE rnk <= N;

-- With CTE (cleaner)
WITH ranked AS (
    SELECT *,
        DENSE_RANK() OVER (
            PARTITION BY department
            ORDER BY salary DESC
        ) AS rnk
    FROM employees
)
SELECT * FROM ranked WHERE rnk <= 3;`,
    usedIn: ["Department Top Three Salaries", "Second Highest Salary"],
    tip: "Use DENSE_RANK for 'allow ties', ROW_NUMBER for 'exactly N rows per group'."
  },
  {
    id: "consecutive-rows",
    title: "Consecutive Row Comparison",
    icon: "📈",
    description: "Compare each row with its previous or next row.",
    template: `-- Method 1: Self-join on consecutive dates
SELECT t2.*
FROM table_name t1
JOIN table_name t2
    ON t2.date = t1.date + INTERVAL '1 day'
WHERE t2.value > t1.value;

-- Method 2: LAG window function (cleaner)
SELECT * FROM (
    SELECT *,
        LAG(value) OVER (ORDER BY date) AS prev_value
    FROM table_name
) sub
WHERE value > prev_value;`,
    usedIn: ["Rising Temperature", "Game Play Analysis IV"],
    tip: "LAG/LEAD is usually cleaner than self-join. Self-join works when you need specific date arithmetic."
  },
  {
    id: "conditional-aggregation",
    title: "Conditional Aggregation",
    icon: "📊",
    description: "Aggregate with different conditions in the same query (pivot pattern).",
    template: `-- Method 1: CASE inside aggregate
SELECT
    category,
    COUNT(CASE WHEN status = 'active' THEN 1 END) AS active,
    COUNT(CASE WHEN status = 'inactive' THEN 1 END) AS inactive,
    ROUND(AVG(CASE WHEN type = 'premium' THEN price END), 2) AS avg_premium
FROM products
GROUP BY category;

-- Method 2: FILTER clause (PostgreSQL only — cleaner!)
SELECT
    category,
    COUNT(*) FILTER (WHERE status = 'active') AS active,
    COUNT(*) FILTER (WHERE status = 'inactive') AS inactive,
    ROUND(AVG(price) FILTER (WHERE type = 'premium'), 2) AS avg_premium
FROM products
GROUP BY category;

-- Percentage calculation pattern
SELECT
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE condition) / COUNT(*),
        2
    ) AS percentage
FROM table_name;`,
    usedIn: ["Count Salary Categories", "Immediate Food Delivery II", "Confirmation Rate", "Queries Quality and Percentage"],
    tip: "PostgreSQL's FILTER (WHERE ...) is cleaner than CASE. Use 100.0 * to force decimal division."
  },
  {
    id: "first-per-group",
    title: "First/Latest Per Group",
    icon: "🥇",
    description: "Find the first or most recent row for each entity.",
    template: `-- Method 1: Window function
SELECT * FROM (
    SELECT *,
        ROW_NUMBER() OVER (
            PARTITION BY user_id
            ORDER BY created_at ASC  -- ASC=first, DESC=latest
        ) AS rn
    FROM orders
) sub
WHERE rn = 1;

-- Method 2: Correlated subquery
SELECT * FROM orders o
WHERE created_at = (
    SELECT MIN(created_at)
    FROM orders
    WHERE user_id = o.user_id
);

-- Method 3: DISTINCT ON (PostgreSQL only!)
SELECT DISTINCT ON (user_id) *
FROM orders
ORDER BY user_id, created_at ASC;`,
    usedIn: ["Immediate Food Delivery II", "Game Play Analysis IV"],
    tip: "DISTINCT ON is PostgreSQL-exclusive and very efficient for this pattern!"
  },
  {
    id: "running-total",
    title: "Running Total / Cumulative Sum",
    icon: "📈",
    description: "Calculate a cumulative sum that grows row by row.",
    template: `-- Running total
SELECT date, amount,
    SUM(amount) OVER (ORDER BY date) AS running_total
FROM transactions;

-- Running total per group
SELECT department, date, amount,
    SUM(amount) OVER (
        PARTITION BY department
        ORDER BY date
    ) AS dept_running_total
FROM transactions;

-- Running count
SELECT date,
    COUNT(*) OVER (ORDER BY date) AS running_count
FROM events;`,
    usedIn: ["Last Person to Fit in the Bus"],
    tip: "Default frame with ORDER BY is ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW — perfect for running totals."
  },
  {
    id: "self-reference",
    title: "Self-Reference / Hierarchy",
    icon: "🔄",
    description: "Query where a table references itself (manager→employee, parent→child).",
    template: `-- Manager-employee relationship
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;

-- Employees earning more than their manager
SELECT e.name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Count direct reports
SELECT m.name, COUNT(e.id) AS direct_reports
FROM employees m
JOIN employees e ON e.manager_id = m.id
GROUP BY m.name
HAVING COUNT(e.id) >= 5;`,
    usedIn: ["Managers with at Least 5 Direct Reports", "Employee Bonus", "Employees Whose Manager Left the Company"],
    tip: "Self-join always needs two aliases for the same table. Think: which alias is the 'main' entity?"
  },
  {
    id: "percentage-ratio",
    title: "Percentage / Ratio Calculation",
    icon: "📐",
    description: "Calculate percentages, ratios, and rates.",
    template: `-- Basic percentage
SELECT
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE condition)
        / NULLIF(COUNT(*), 0),
        2
    ) AS percentage
FROM table_name;

-- Percentage per group
SELECT category,
    ROUND(
        100.0 * SUM(CASE WHEN is_returned THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        2
    ) AS return_rate
FROM orders
GROUP BY category;

-- Rate using two tables
SELECT u.user_id,
    ROUND(
        COALESCE(
            COUNT(c.action) FILTER (WHERE c.action = 'confirmed')::numeric
            / NULLIF(COUNT(c.action), 0),
            0
        ),
        2
    ) AS confirmation_rate
FROM users u
LEFT JOIN confirmations c ON u.user_id = c.user_id
GROUP BY u.user_id;`,
    usedIn: ["Percentage of Users Attended a Contest", "Queries Quality and Percentage", "Confirmation Rate", "Immediate Food Delivery II"],
    tip: "Always use NULLIF(denominator, 0) to avoid division by zero. Use 100.0 (not 100) for decimal result."
  },
  {
    id: "date-diff-pattern",
    title: "Date Difference & Gaps",
    icon: "📅",
    description: "Calculate differences between dates and find gaps.",
    template: `-- Days between dates (PostgreSQL)
SELECT date_col2 - date_col1 AS days_diff
FROM table_name;

-- Filter last N days
SELECT * FROM activity
WHERE activity_date >= CURRENT_DATE - INTERVAL '30 days';

-- Consecutive dates with self-join
SELECT b.id
FROM weather a
JOIN weather b
    ON b.recordDate = a.recordDate + INTERVAL '1 day'
WHERE b.temperature > a.temperature;

-- Monthly aggregation
SELECT DATE_TRUNC('month', order_date) AS month,
       COUNT(*) AS orders
FROM orders
GROUP BY 1
ORDER BY 1;`,
    usedIn: ["Rising Temperature", "User Activity for the Past 30 Days I", "Monthly Transactions I", "Game Play Analysis IV"],
    tip: "PostgreSQL uses date subtraction (date - date = integer). No DATEDIFF function — just subtract!"
  },
  {
    id: "swap-toggle",
    title: "Swap / Toggle Values",
    icon: "🔄",
    description: "Swap values between rows or toggle between two values.",
    template: `-- Toggle values with CASE
UPDATE salary
SET sex = CASE
    WHEN sex = 'm' THEN 'f'
    ELSE 'm'
END;

-- Swap adjacent rows (Exchange Seats pattern)
SELECT
    CASE
        WHEN id % 2 = 1 AND id = (SELECT MAX(id) FROM seat)
            THEN id                      -- last odd row stays
        WHEN id % 2 = 1 THEN id + 1     -- odd → next
        ELSE id - 1                       -- even → previous
    END AS id,
    student
FROM seat
ORDER BY id;`,
    usedIn: ["Swap Salary", "Exchange Seats"],
    tip: "CASE WHEN is the workhorse for swap/toggle. Watch for edge cases (odd number of rows)!"
  }
];

// ═══════════════════════════════════════════════════════════════
//  PROBLEMS DATA — ALL 50 PROBLEMS
// ═══════════════════════════════════════════════════════════════

const PROBLEMS = [
  // ─────────────────── SELECT ───────────────────
  {
    id: 1757,
    title: "Recyclable and Low Fat Products",
    category: "Select",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/recyclable-and-low-fat-products/",
    concepts: ["SELECT", "WHERE", "AND"],
    hint: "Simple WHERE with two conditions using AND.",
    approach: `SELECT product_id
FROM Products
WHERE low_fats = 'Y' AND recyclable = 'Y';`
  },
  {
    id: 584,
    title: "Find Customer Referee",
    category: "Select",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/find-customer-referee/",
    concepts: ["WHERE", "IS NULL", "NULL handling", "OR"],
    hint: "Remember: NULL != 2 is NULL (not TRUE). Use IS NULL or COALESCE.",
    approach: `-- Method 1: IS NULL
SELECT name FROM Customer
WHERE referee_id != 2 OR referee_id IS NULL;

-- Method 2: COALESCE
SELECT name FROM Customer
WHERE COALESCE(referee_id, 0) != 2;`
  },
  {
    id: 595,
    title: "Big Countries",
    category: "Select",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/big-countries/",
    concepts: ["SELECT", "WHERE", "OR"],
    hint: "Filter with OR for two separate conditions.",
    approach: `SELECT name, population, area
FROM World
WHERE area >= 3000000 OR population >= 25000000;`
  },
  {
    id: 1148,
    title: "Article Views I",
    category: "Select",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/article-views-i/",
    concepts: ["SELECT DISTINCT", "WHERE", "Self-reference", "ORDER BY"],
    hint: "Find where author_id = viewer_id (author viewed own article).",
    approach: `SELECT DISTINCT author_id AS id
FROM Views
WHERE author_id = viewer_id
ORDER BY id;`
  },
  {
    id: 1683,
    title: "Invalid Tweets",
    category: "Select",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/invalid-tweets/",
    concepts: ["WHERE", "LENGTH", "String functions"],
    hint: "Use LENGTH() or CHAR_LENGTH() to check string length > 15.",
    approach: `SELECT tweet_id
FROM Tweets
WHERE LENGTH(content) > 15;`
  },
  // ─────────────────── BASIC JOINS ───────────────────
  {
    id: 1378,
    title: "Replace Employee ID With The Unique Identifier",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/replace-employee-id-with-the-unique-identifier/",
    concepts: ["LEFT JOIN"],
    hint: "LEFT JOIN to keep all employees even if they don't have a unique ID.",
    approach: `SELECT eu.unique_id, e.name
FROM Employees e
LEFT JOIN EmployeeUNI eu ON e.id = eu.id;`
  },
  {
    id: 1068,
    title: "Product Sales Analysis I",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/product-sales-analysis-i/",
    concepts: ["INNER JOIN"],
    hint: "Simple JOIN between Sales and Product tables.",
    approach: `SELECT p.product_name, s.year, s.price
FROM Sales s
JOIN Product p ON s.product_id = p.product_id;`
  },
  {
    id: 1581,
    title: "Customer Who Visited but Did Not Make Any Transactions",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/customer-who-visited-but-did-not-make-any-transactions/",
    concepts: ["LEFT JOIN", "IS NULL", "Anti-join", "COUNT", "GROUP BY"],
    hint: "LEFT JOIN Visits to Transactions, then find where transaction IS NULL.",
    approach: `SELECT v.customer_id, COUNT(*) AS count_no_trans
FROM Visits v
LEFT JOIN Transactions t ON v.visit_id = t.visit_id
WHERE t.transaction_id IS NULL
GROUP BY v.customer_id;`
  },
  {
    id: 197,
    title: "Rising Temperature",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/rising-temperature/",
    concepts: ["Self-join", "Date arithmetic", "INTERVAL"],
    hint: "Self-join Weather table, comparing each day with the previous day using date arithmetic.",
    approach: `-- Method 1: Self-join with INTERVAL
SELECT w2.id
FROM Weather w1
JOIN Weather w2
    ON w2.recordDate = w1.recordDate + INTERVAL '1 day'
WHERE w2.temperature > w1.temperature;

-- Method 2: LAG window function
SELECT id FROM (
    SELECT id, temperature,
        LAG(temperature) OVER (ORDER BY recordDate) AS prev_temp
    FROM Weather
) sub
WHERE temperature > prev_temp;`
  },
  {
    id: 1661,
    title: "Average Time of Process per Machine",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/average-time-of-process-per-machine/",
    concepts: ["Self-join", "AVG", "ROUND", "GROUP BY"],
    hint: "Self-join Activity table on machine_id and process_id, matching 'start' with 'end'.",
    approach: `SELECT a1.machine_id,
    ROUND(AVG(a2.timestamp - a1.timestamp)::numeric, 3) AS processing_time
FROM Activity a1
JOIN Activity a2
    ON a1.machine_id = a2.machine_id
    AND a1.process_id = a2.process_id
    AND a1.activity_type = 'start'
    AND a2.activity_type = 'end'
GROUP BY a1.machine_id;`
  },
  {
    id: 577,
    title: "Employee Bonus",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/employee-bonus/",
    concepts: ["LEFT JOIN", "IS NULL", "OR", "NULL handling"],
    hint: "LEFT JOIN to include employees with no bonus (NULL). Filter bonus < 1000 OR IS NULL.",
    approach: `SELECT e.name, b.bonus
FROM Employee e
LEFT JOIN Bonus b ON e.empId = b.empId
WHERE b.bonus < 1000 OR b.bonus IS NULL;`
  },
  {
    id: 1280,
    title: "Students and Examinations",
    category: "Basic Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/students-and-examinations/",
    concepts: ["CROSS JOIN", "LEFT JOIN", "COUNT", "GROUP BY"],
    hint: "CROSS JOIN Students × Subjects to get all combinations, then LEFT JOIN Examinations.",
    approach: `SELECT s.student_id, s.student_name, sub.subject_name,
    COUNT(e.subject_name) AS attended_exams
FROM Students s
CROSS JOIN Subjects sub
LEFT JOIN Examinations e
    ON s.student_id = e.student_id
    AND sub.subject_name = e.subject_name
GROUP BY s.student_id, s.student_name, sub.subject_name
ORDER BY s.student_id, sub.subject_name;`
  },
  {
    id: 570,
    title: "Managers with at Least 5 Direct Reports",
    category: "Basic Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/managers-with-at-least-5-direct-reports/",
    concepts: ["Self-join", "GROUP BY", "HAVING", "COUNT"],
    hint: "Self-join Employee on managerId = id, group by manager, HAVING COUNT >= 5.",
    approach: `SELECT m.name
FROM Employee e
JOIN Employee m ON e.managerId = m.id
GROUP BY m.id, m.name
HAVING COUNT(e.id) >= 5;`
  },
  {
    id: 1934,
    title: "Confirmation Rate",
    category: "Basic Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/confirmation-rate/",
    concepts: ["LEFT JOIN", "AVG", "CASE", "COALESCE", "ROUND"],
    hint: "LEFT JOIN, then calculate ratio of 'confirmed' actions to total actions.",
    approach: `SELECT s.user_id,
    ROUND(
        COALESCE(
            AVG(CASE WHEN c.action = 'confirmed' THEN 1.0 ELSE 0.0 END),
            0
        ),
        2
    ) AS confirmation_rate
FROM Signups s
LEFT JOIN Confirmations c ON s.user_id = c.user_id
GROUP BY s.user_id;`
  },
  // ─────────────────── BASIC AGGREGATE FUNCTIONS ───────────────────
  {
    id: 620,
    title: "Not Boring Movies",
    category: "Aggregate Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/not-boring-movies/",
    concepts: ["WHERE", "AND", "Modulo operator", "ORDER BY"],
    hint: "Filter odd id (id % 2 = 1) AND description != 'boring', order by rating DESC.",
    approach: `SELECT *
FROM Cinema
WHERE id % 2 = 1 AND description != 'boring'
ORDER BY rating DESC;`
  },
  {
    id: 1251,
    title: "Average Selling Price",
    category: "Aggregate Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/average-selling-price/",
    concepts: ["JOIN", "SUM", "ROUND", "Weighted average", "COALESCE"],
    hint: "Weighted average: SUM(price × units) / SUM(units). Join on product_id AND date range.",
    approach: `SELECT p.product_id,
    COALESCE(
        ROUND(
            SUM(p.price * u.units)::numeric / NULLIF(SUM(u.units), 0),
            2
        ),
        0
    ) AS average_price
FROM Prices p
LEFT JOIN UnitsSold u
    ON p.product_id = u.product_id
    AND u.purchase_date BETWEEN p.start_date AND p.end_date
GROUP BY p.product_id;`
  },
  {
    id: 1075,
    title: "Project Employees I",
    category: "Aggregate Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/project-employees-i/",
    concepts: ["JOIN", "AVG", "ROUND", "GROUP BY"],
    hint: "Join Project with Employee, group by project, calculate AVG experience.",
    approach: `SELECT p.project_id,
    ROUND(AVG(e.experience_years), 2) AS average_years
FROM Project p
JOIN Employee e ON p.employee_id = e.employee_id
GROUP BY p.project_id;`
  },
  {
    id: 1633,
    title: "Percentage of Users Attended a Contest",
    category: "Aggregate Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/percentage-of-users-attended-a-contest/",
    concepts: ["COUNT", "Subquery", "ROUND", "GROUP BY", "ORDER BY", "Percentage"],
    hint: "COUNT registered per contest / total users × 100. Use subquery for total users.",
    approach: `SELECT contest_id,
    ROUND(
        100.0 * COUNT(DISTINCT user_id)
        / (SELECT COUNT(*) FROM Users),
        2
    ) AS percentage
FROM Register
GROUP BY contest_id
ORDER BY percentage DESC, contest_id;`
  },
  {
    id: 1211,
    title: "Queries Quality and Percentage",
    category: "Aggregate Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/queries-quality-and-percentage/",
    concepts: ["AVG", "ROUND", "CASE", "GROUP BY", "Type casting"],
    hint: "Quality = AVG(rating/position). Poor query % = ratio where rating < 3.",
    approach: `SELECT query_name,
    ROUND(AVG(rating::numeric / position), 2) AS quality,
    ROUND(
        100.0 * SUM(CASE WHEN rating < 3 THEN 1 ELSE 0 END)
        / COUNT(*),
        2
    ) AS poor_query_percentage
FROM Queries
WHERE query_name IS NOT NULL
GROUP BY query_name;`
  },
  {
    id: 1193,
    title: "Monthly Transactions I",
    category: "Aggregate Functions",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/monthly-transactions-i/",
    concepts: ["DATE_TRUNC", "TO_CHAR", "COUNT", "SUM", "CASE", "GROUP BY"],
    hint: "Group by month (use TO_CHAR or DATE_TRUNC). Conditional COUNT/SUM for approved.",
    approach: `SELECT
    TO_CHAR(trans_date, 'YYYY-MM') AS month,
    country,
    COUNT(*) AS trans_count,
    COUNT(*) FILTER (WHERE state = 'approved') AS approved_count,
    SUM(amount) AS trans_total_amount,
    COALESCE(SUM(amount) FILTER (WHERE state = 'approved'), 0) AS approved_total_amount
FROM Transactions
GROUP BY TO_CHAR(trans_date, 'YYYY-MM'), country;`
  },
  {
    id: 1174,
    title: "Immediate Food Delivery II",
    category: "Aggregate Functions",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/immediate-food-delivery-ii/",
    concepts: ["Window functions", "ROW_NUMBER", "CASE", "Percentage", "First per group"],
    hint: "Find each customer's first order, then check if it was 'immediate' (order_date = pref_delivery_date).",
    approach: `-- Using window function for first order
WITH first_orders AS (
    SELECT *,
        ROW_NUMBER() OVER (
            PARTITION BY customer_id
            ORDER BY order_date
        ) AS rn
    FROM Delivery
)
SELECT ROUND(
    100.0 * SUM(CASE WHEN order_date = customer_pref_delivery_date THEN 1 ELSE 0 END)
    / COUNT(*),
    2
) AS immediate_percentage
FROM first_orders
WHERE rn = 1;`
  },
  {
    id: 550,
    title: "Game Play Analysis IV",
    category: "Aggregate Functions",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/game-play-analysis-iv/",
    concepts: ["Window functions", "MIN", "Date arithmetic", "Percentage", "DISTINCT"],
    hint: "Find first login date per player, check if they logged in the next day.",
    approach: `-- Step 1: Find each player's first login
-- Step 2: Check if they logged in day after first login
WITH first_login AS (
    SELECT player_id,
        MIN(event_date) AS first_date
    FROM Activity
    GROUP BY player_id
)
SELECT ROUND(
    COUNT(DISTINCT a.player_id)::numeric
    / (SELECT COUNT(DISTINCT player_id) FROM Activity),
    2
) AS fraction
FROM first_login f
JOIN Activity a
    ON f.player_id = a.player_id
    AND a.event_date = f.first_date + INTERVAL '1 day';`
  },
  // ─────────────────── SORTING & GROUPING ───────────────────
  {
    id: 2356,
    title: "Number of Unique Subjects Taught by Each Teacher",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/number-of-unique-subjects-taught-by-each-teacher/",
    concepts: ["COUNT DISTINCT", "GROUP BY"],
    hint: "GROUP BY teacher_id, COUNT(DISTINCT subject_id).",
    approach: `SELECT teacher_id,
    COUNT(DISTINCT subject_id) AS cnt
FROM Teacher
GROUP BY teacher_id;`
  },
  {
    id: 1141,
    title: "User Activity for the Past 30 Days I",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/user-activity-for-the-past-30-days-i/",
    concepts: ["WHERE", "Date range", "COUNT DISTINCT", "GROUP BY", "INTERVAL"],
    hint: "Filter last 30 days, group by date, count distinct users.",
    approach: `SELECT activity_date AS day,
    COUNT(DISTINCT user_id) AS active_users
FROM Activity
WHERE activity_date BETWEEN '2019-06-28'::date AND '2019-07-27'::date
GROUP BY activity_date;`
  },
  {
    id: 596,
    title: "Classes More Than 5 Students",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/classes-more-than-5-students/",
    concepts: ["GROUP BY", "HAVING", "COUNT"],
    hint: "GROUP BY class, HAVING COUNT(student) >= 5.",
    approach: `SELECT class
FROM Courses
GROUP BY class
HAVING COUNT(student) >= 5;`
  },
  {
    id: 1729,
    title: "Find Followers Count",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/find-followers-count/",
    concepts: ["COUNT", "GROUP BY", "ORDER BY"],
    hint: "Group by user_id, count followers, order by user_id.",
    approach: `SELECT user_id,
    COUNT(follower_id) AS followers_count
FROM Followers
GROUP BY user_id
ORDER BY user_id;`
  },
  {
    id: 619,
    title: "Biggest Single Number",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/biggest-single-number/",
    concepts: ["GROUP BY", "HAVING", "MAX", "Subquery"],
    hint: "Find numbers appearing exactly once, then get the MAX.",
    approach: `SELECT MAX(num) AS num
FROM (
    SELECT num
    FROM MyNumbers
    GROUP BY num
    HAVING COUNT(*) = 1
) singles;`
  },
  {
    id: 1045,
    title: "Customers Who Bought All Products",
    category: "Sorting & Grouping",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/customers-who-bought-all-products/",
    concepts: ["GROUP BY", "HAVING", "COUNT DISTINCT", "Subquery"],
    hint: "Group by customer, HAVING COUNT(DISTINCT product) = total products in Product table.",
    approach: `SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (
    SELECT COUNT(*) FROM Product
);`
  },
  // ─────────────────── ADVANCED SELECT & JOINS ───────────────────
  {
    id: 1731,
    title: "The Number of Employees Which Report to Each Employee",
    category: "Advanced Select & Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/the-number-of-employees-which-report-to-each-employee/",
    concepts: ["Self-join", "COUNT", "ROUND", "AVG", "GROUP BY"],
    hint: "Self-join employees table: reports_to = manager's employee_id.",
    approach: `SELECT m.employee_id, m.name,
    COUNT(e.employee_id) AS reports_count,
    ROUND(AVG(e.age)) AS average_age
FROM Employees e
JOIN Employees m ON e.reports_to = m.employee_id
GROUP BY m.employee_id, m.name
ORDER BY m.employee_id;`
  },
  {
    id: 1789,
    title: "Primary Department for Each Employee",
    category: "Advanced Select & Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/primary-department-for-each-employee/",
    concepts: ["UNION", "GROUP BY", "HAVING", "COUNT", "WHERE"],
    hint: "Employees with primary_flag = 'Y' OR those in only one department.",
    approach: `-- Method 1: UNION
SELECT employee_id, department_id
FROM Employee
WHERE primary_flag = 'Y'
UNION
SELECT employee_id, department_id
FROM Employee
GROUP BY employee_id, department_id
HAVING COUNT(*) OVER (PARTITION BY employee_id) = 1;

-- Method 2: Window function
SELECT employee_id, department_id
FROM (
    SELECT *,
        COUNT(*) OVER (PARTITION BY employee_id) AS dept_count
    FROM Employee
) sub
WHERE primary_flag = 'Y' OR dept_count = 1;`
  },
  {
    id: 610,
    title: "Triangle Judgement",
    category: "Advanced Select & Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/triangle-judgement/",
    concepts: ["CASE WHEN", "Boolean logic"],
    hint: "Triangle inequality: all three pairs of sides must satisfy a + b > c.",
    approach: `SELECT x, y, z,
    CASE
        WHEN x + y > z AND x + z > y AND y + z > x
        THEN 'Yes'
        ELSE 'No'
    END AS triangle
FROM Triangle;`
  },
  {
    id: 180,
    title: "Consecutive Numbers",
    category: "Advanced Select & Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/consecutive-numbers/",
    concepts: ["LEAD", "LAG", "Window functions", "Self-join", "DISTINCT"],
    hint: "Find where current = next = next-next. Use LEAD or triple self-join.",
    approach: `-- Method 1: LEAD window function
SELECT DISTINCT num AS ConsecutiveNums
FROM (
    SELECT num,
        LEAD(num, 1) OVER (ORDER BY id) AS next1,
        LEAD(num, 2) OVER (ORDER BY id) AS next2
    FROM Logs
) sub
WHERE num = next1 AND num = next2;

-- Method 2: Self-join
SELECT DISTINCT l1.num AS ConsecutiveNums
FROM Logs l1
JOIN Logs l2 ON l1.id = l2.id - 1
JOIN Logs l3 ON l1.id = l3.id - 2
WHERE l1.num = l2.num AND l2.num = l3.num;`
  },
  {
    id: 1164,
    title: "Product Price at a Given Date",
    category: "Advanced Select & Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/product-price-at-a-given-date/",
    concepts: ["Window functions", "DISTINCT ON", "COALESCE", "CTE", "LEFT JOIN"],
    hint: "Find the latest price change on or before the date. Default is 10.",
    approach: `-- Find latest price on or before 2019-08-16
WITH latest_prices AS (
    SELECT DISTINCT ON (product_id)
        product_id, new_price
    FROM Products
    WHERE change_date <= '2019-08-16'
    ORDER BY product_id, change_date DESC
),
all_products AS (
    SELECT DISTINCT product_id FROM Products
)
SELECT ap.product_id,
    COALESCE(lp.new_price, 10) AS price
FROM all_products ap
LEFT JOIN latest_prices lp ON ap.product_id = lp.product_id;`
  },
  {
    id: 1204,
    title: "Last Person to Fit in the Bus",
    category: "Advanced Select & Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/last-person-to-fit-in-the-bus/",
    concepts: ["Window functions", "Running total", "SUM OVER", "ORDER BY"],
    hint: "Running total of weight ordered by turn. Find last person where total <= 1000.",
    approach: `SELECT person_name
FROM (
    SELECT person_name,
        SUM(weight) OVER (ORDER BY turn) AS running_total
    FROM Queue
) sub
WHERE running_total <= 1000
ORDER BY running_total DESC
LIMIT 1;`
  },
  {
    id: 1907,
    title: "Count Salary Categories",
    category: "Advanced Select & Joins",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/count-salary-categories/",
    concepts: ["UNION ALL", "CASE WHEN", "COUNT", "CTE"],
    hint: "Create three categories (Low, Average, High), count accounts in each.",
    approach: `SELECT 'Low Salary' AS category,
    COUNT(*) FILTER (WHERE income < 20000) AS accounts_count
FROM Accounts
UNION ALL
SELECT 'Average Salary',
    COUNT(*) FILTER (WHERE income BETWEEN 20000 AND 50000)
FROM Accounts
UNION ALL
SELECT 'High Salary',
    COUNT(*) FILTER (WHERE income > 50000)
FROM Accounts;`
  },
  // ─────────────────── SUBQUERIES ───────────────────
  {
    id: 1978,
    title: "Employees Whose Manager Left the Company",
    category: "Subqueries",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/employees-whose-manager-left-the-company/",
    concepts: ["LEFT JOIN", "IS NULL", "NOT IN", "WHERE", "Anti-join"],
    hint: "Find employees with salary < 30000 whose manager_id is NOT in the employee table.",
    approach: `-- Method 1: LEFT JOIN anti-pattern
SELECT e.employee_id
FROM Employees e
LEFT JOIN Employees m ON e.manager_id = m.employee_id
WHERE e.salary < 30000
    AND e.manager_id IS NOT NULL
    AND m.employee_id IS NULL
ORDER BY e.employee_id;

-- Method 2: NOT IN
SELECT employee_id
FROM Employees
WHERE salary < 30000
    AND manager_id IS NOT NULL
    AND manager_id NOT IN (SELECT employee_id FROM Employees)
ORDER BY employee_id;`
  },
  {
    id: 626,
    title: "Exchange Seats",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/exchange-seats/",
    concepts: ["CASE WHEN", "Modulo", "Subquery", "Swap pattern"],
    hint: "Swap adjacent IDs: odd→+1, even→−1. Handle last row if odd total.",
    approach: `SELECT
    CASE
        WHEN id % 2 = 1 AND id = (SELECT MAX(id) FROM Seat) THEN id
        WHEN id % 2 = 1 THEN id + 1
        ELSE id - 1
    END AS id,
    student
FROM Seat
ORDER BY id;`
  },
  {
    id: 1341,
    title: "Movie Rating",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/movie-rating/",
    concepts: ["UNION ALL", "ORDER BY", "LIMIT", "JOIN", "COUNT", "AVG", "Subquery"],
    hint: "Two separate queries UNIONed: (1) user with most ratings, (2) movie with highest avg rating in Feb 2020.",
    approach: `-- User with most ratings (alphabetically first if tie)
(SELECT u.name AS results
FROM MovieRating mr
JOIN Users u ON mr.user_id = u.user_id
GROUP BY u.name
ORDER BY COUNT(*) DESC, u.name
LIMIT 1)

UNION ALL

-- Movie with highest avg rating in Feb 2020
(SELECT m.title AS results
FROM MovieRating mr
JOIN Movies m ON mr.movie_id = m.movie_id
WHERE mr.created_at BETWEEN '2020-02-01' AND '2020-02-29'
GROUP BY m.title
ORDER BY AVG(mr.rating) DESC, m.title
LIMIT 1);`
  },
  {
    id: 1321,
    title: "Restaurant Growth",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/restaurant-growth/",
    concepts: ["Window functions", "SUM OVER", "Moving window", "ROWS BETWEEN", "DATE"],
    hint: "7-day moving average: SUM/AVG over ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.",
    approach: `WITH daily AS (
    SELECT visited_on,
        SUM(amount) AS day_total
    FROM Customer
    GROUP BY visited_on
)
SELECT visited_on,
    SUM(day_total) OVER (
        ORDER BY visited_on
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS amount,
    ROUND(
        AVG(day_total) OVER (
            ORDER BY visited_on
            ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ),
        2
    ) AS average_amount
FROM daily
ORDER BY visited_on
OFFSET 6;  -- skip first 6 days (not enough history)`
  },
  {
    id: 602,
    title: "Friend Requests II: Who Has the Most Friends",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/friend-requests-ii-who-has-the-most-friends/",
    concepts: ["UNION ALL", "COUNT", "GROUP BY", "ORDER BY", "LIMIT"],
    hint: "Count friends from both directions: as requester and as accepter. UNION ALL both.",
    approach: `WITH all_friends AS (
    SELECT requester_id AS id FROM RequestAccepted
    UNION ALL
    SELECT accepter_id AS id FROM RequestAccepted
)
SELECT id, COUNT(*) AS num
FROM all_friends
GROUP BY id
ORDER BY num DESC
LIMIT 1;`
  },
  {
    id: 585,
    title: "Investments in 2016",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/investments-in-2016/",
    concepts: ["HAVING", "GROUP BY", "Subquery", "COUNT", "SUM"],
    hint: "tiv_2015 shared by multiple, but (lat, lon) is unique. Use HAVING for both filters.",
    approach: `SELECT ROUND(SUM(tiv_2016)::numeric, 2) AS tiv_2016
FROM Insurance
WHERE tiv_2015 IN (
    SELECT tiv_2015 FROM Insurance
    GROUP BY tiv_2015
    HAVING COUNT(*) > 1
)
AND (lat, lon) IN (
    SELECT lat, lon FROM Insurance
    GROUP BY lat, lon
    HAVING COUNT(*) = 1
);`
  },
  {
    id: 185,
    title: "Department Top Three Salaries",
    category: "Subqueries",
    difficulty: "Hard",
    link: "https://leetcode.com/problems/department-top-three-salaries/",
    concepts: ["DENSE_RANK", "Window functions", "PARTITION BY", "Top N per group", "JOIN"],
    hint: "Use DENSE_RANK partitioned by department, ordered by salary DESC. Filter rank <= 3.",
    approach: `SELECT d.name AS Department,
    e.name AS Employee,
    e.salary AS Salary
FROM (
    SELECT *,
        DENSE_RANK() OVER (
            PARTITION BY departmentId
            ORDER BY salary DESC
        ) AS rnk
    FROM Employee
) e
JOIN Department d ON e.departmentId = d.id
WHERE e.rnk <= 3;`
  },
  // ─────────────────── ADVANCED STRING FUNCTIONS / REGEX / CLAUSE ───────────────────
  {
    id: 1667,
    title: "Fix Names in a Table",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/fix-names-in-a-table/",
    concepts: ["CONCAT", "UPPER", "LOWER", "SUBSTRING", "String functions"],
    hint: "Capitalize first letter, lowercase the rest. Use UPPER + LOWER + SUBSTRING.",
    approach: `-- Method 1: CONCAT + UPPER + LOWER
SELECT user_id,
    CONCAT(
        UPPER(SUBSTRING(name FROM 1 FOR 1)),
        LOWER(SUBSTRING(name FROM 2))
    ) AS name
FROM Users
ORDER BY user_id;

-- Method 2: INITCAP (PostgreSQL only — simpler!)
SELECT user_id, INITCAP(name) AS name
FROM Users
ORDER BY user_id;`
  },
  {
    id: 1527,
    title: "Patients With a Condition",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/patients-with-a-condition/",
    concepts: ["LIKE", "Pattern matching", "OR"],
    hint: "Find 'DIAB1' at start of conditions or after a space.",
    approach: `SELECT patient_id, patient_name, conditions
FROM Patients
WHERE conditions LIKE 'DIAB1%'
   OR conditions LIKE '% DIAB1%';`
  },
  {
    id: 196,
    title: "Delete Duplicate Emails",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/delete-duplicate-emails/",
    concepts: ["DELETE", "Self-join", "MIN", "GROUP BY", "Subquery"],
    hint: "Keep the row with the smallest id for each email. Delete the rest.",
    approach: `-- Method 1: Subquery with MIN
DELETE FROM Person
WHERE id NOT IN (
    SELECT MIN(id) FROM Person GROUP BY email
);

-- Method 2: Self-join
DELETE FROM Person p1
USING Person p2
WHERE p1.email = p2.email AND p1.id > p2.id;`
  },
  {
    id: 176,
    title: "Second Highest Salary",
    category: "String Functions",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/second-highest-salary/",
    concepts: ["DISTINCT", "ORDER BY", "LIMIT", "OFFSET", "Subquery", "NULL handling"],
    hint: "Order by salary DESC, OFFSET 1, LIMIT 1. Wrap in subquery to return NULL if no result.",
    approach: `-- Wrap in outer SELECT to return NULL if no second salary
SELECT (
    SELECT DISTINCT salary
    FROM Employee
    ORDER BY salary DESC
    LIMIT 1 OFFSET 1
) AS SecondHighestSalary;

-- Alternative: DENSE_RANK
SELECT MAX(salary) AS SecondHighestSalary
FROM (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM Employee
) sub
WHERE rnk = 2;`
  },
  {
    id: 1484,
    title: "Group Sold Products By The Date",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/group-sold-products-by-the-date/",
    concepts: ["GROUP BY", "COUNT DISTINCT", "STRING_AGG", "ORDER BY"],
    hint: "GROUP BY sell_date, use STRING_AGG for comma-separated product names.",
    approach: `SELECT sell_date,
    COUNT(DISTINCT product) AS num_sold,
    STRING_AGG(DISTINCT product, ',' ORDER BY product) AS products
FROM Activities
GROUP BY sell_date
ORDER BY sell_date;`
  },
  {
    id: 1327,
    title: "List the Products Ordered in a Period",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/list-the-products-ordered-in-a-period/",
    concepts: ["JOIN", "SUM", "GROUP BY", "HAVING", "Date filtering"],
    hint: "Join Products with Orders, filter Feb 2020, group by product, HAVING SUM >= 100.",
    approach: `SELECT p.product_name, SUM(o.unit) AS unit
FROM Products p
JOIN Orders o ON p.product_id = o.product_id
WHERE o.order_date BETWEEN '2020-02-01' AND '2020-02-29'
GROUP BY p.product_name
HAVING SUM(o.unit) >= 100;`
  },
  {
    id: 1517,
    title: "Find Users With Valid E-Mails",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/find-users-with-valid-e-mails/",
    concepts: ["Regex", "POSIX regex", "Pattern matching"],
    hint: "Use POSIX regex to validate email format: starts with letter, contains @leetcode.com.",
    approach: `-- PostgreSQL POSIX regex
SELECT user_id, name, mail
FROM Users
WHERE mail ~ '^[A-Za-z][A-Za-z0-9._-]*@leetcode\\.com$';`
  },
  {
    id: 627,
    title: "Swap Salary",
    category: "String Functions",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/swap-salary/",
    concepts: ["UPDATE", "CASE WHEN", "Toggle pattern"],
    hint: "UPDATE with CASE to swap 'm' and 'f'.",
    approach: `UPDATE Salary
SET sex = CASE
    WHEN sex = 'm' THEN 'f'
    ELSE 'm'
END;`
  },
  {
    id: 1070,
    title: "Product Sales Analysis III",
    category: "Subqueries",
    difficulty: "Medium",
    link: "https://leetcode.com/problems/product-sales-analysis-iii/",
    concepts: ["Window functions", "RANK", "MIN", "Subquery", "First per group"],
    hint: "Find the first year each product was sold. Use MIN or RANK.",
    approach: `-- Method 1: MIN subquery
SELECT product_id, year AS first_year, quantity, price
FROM Sales
WHERE (product_id, year) IN (
    SELECT product_id, MIN(year)
    FROM Sales
    GROUP BY product_id
);

-- Method 2: RANK window function
SELECT product_id, year AS first_year, quantity, price
FROM (
    SELECT *,
        RANK() OVER (PARTITION BY product_id ORDER BY year) AS rnk
    FROM Sales
) sub
WHERE rnk = 1;`
  },
  {
    id: 1084,
    title: "Sales Analysis III",
    category: "Sorting & Grouping",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/sales-analysis-iii/",
    concepts: ["JOIN", "GROUP BY", "HAVING", "MIN", "MAX", "Date range"],
    hint: "Products sold ONLY in Q1 2019: MIN(sale_date) >= start AND MAX(sale_date) <= end.",
    approach: `SELECT p.product_id, p.product_name
FROM Product p
JOIN Sales s ON p.product_id = s.product_id
GROUP BY p.product_id, p.product_name
HAVING MIN(s.sale_date) >= '2019-01-01'
   AND MAX(s.sale_date) <= '2019-03-31';`
  },
  {
    id: 1795,
    title: "Rearrange Products Table",
    category: "Advanced Select & Joins",
    difficulty: "Easy",
    link: "https://leetcode.com/problems/rearrange-products-table/",
    concepts: ["UNION ALL", "Unpivot", "WHERE IS NOT NULL"],
    hint: "Unpivot: 3 separate SELECTs (one per store column) UNIONed.",
    approach: `SELECT product_id, 'store1' AS store, store1 AS price
FROM Products WHERE store1 IS NOT NULL
UNION ALL
SELECT product_id, 'store2', store2
FROM Products WHERE store2 IS NOT NULL
UNION ALL
SELECT product_id, 'store3', store3
FROM Products WHERE store3 IS NOT NULL;`
  }
];

// ═══════════════════════════════════════════════════════════════
//  QUICK REFERENCE SNIPPETS
// ═══════════════════════════════════════════════════════════════

const QUICK_REF = [
  {
    title: "SELECT Template",
    category: "Basics",
    code: `SELECT column1, column2, expression AS alias
FROM table_name
WHERE condition
GROUP BY column1
HAVING aggregate_condition
ORDER BY column1 DESC
LIMIT 10 OFFSET 0;`
  },
  {
    title: "JOIN Types",
    category: "Joins",
    code: `-- INNER (only matches)
FROM a INNER JOIN b ON a.id = b.a_id

-- LEFT (all from left + matches)
FROM a LEFT JOIN b ON a.id = b.a_id

-- RIGHT (all from right + matches)
FROM a RIGHT JOIN b ON a.id = b.a_id

-- FULL OUTER (all from both)
FROM a FULL OUTER JOIN b ON a.id = b.a_id

-- CROSS (cartesian product)
FROM a CROSS JOIN b

-- Self-join
FROM employees e JOIN employees m ON e.mgr_id = m.id`
  },
  {
    title: "Aggregate Functions",
    category: "Aggregates",
    code: `COUNT(*)              -- all rows
COUNT(column)          -- non-NULL rows
COUNT(DISTINCT col)    -- unique non-NULL
SUM(column)            -- total
AVG(column)            -- average
MIN(column)            -- minimum
MAX(column)            -- maximum
STRING_AGG(col, ',')   -- concatenate strings
ARRAY_AGG(col)         -- collect into array

-- PostgreSQL FILTER
COUNT(*) FILTER (WHERE status = 'active')`
  },
  {
    title: "Window Functions",
    category: "Window",
    code: `-- Ranking
ROW_NUMBER() OVER (ORDER BY col)
RANK()       OVER (ORDER BY col)
DENSE_RANK() OVER (ORDER BY col)

-- Value access
LAG(col, 1)  OVER (ORDER BY col)   -- previous
LEAD(col, 1) OVER (ORDER BY col)   -- next
FIRST_VALUE(col) OVER (...)
LAST_VALUE(col)  OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)

-- Aggregates as window
SUM(col) OVER (PARTITION BY grp ORDER BY col)  -- running total
AVG(col) OVER (ORDER BY col ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`
  },
  {
    title: "String Functions",
    category: "Strings",
    code: `LENGTH('text')                -- 4
UPPER('text')                 -- TEXT
LOWER('TEXT')                 -- text
INITCAP('hello world')       -- Hello World
TRIM('  hi  ')               -- 'hi'
SUBSTRING(col FROM 1 FOR 3)  -- first 3 chars
LEFT(col, 3)                 -- first 3 chars
RIGHT(col, 3)                -- last 3 chars
REPLACE(col, 'old', 'new')   -- replace text
CONCAT(a, b, c)              -- concatenate
a || b                        -- concatenate (PG)
POSITION('x' IN col)         -- find position
LPAD('42', 5, '0')           -- 00042`
  },
  {
    title: "Date Functions (PostgreSQL)",
    category: "Dates",
    code: `CURRENT_DATE                            -- today
NOW()                                   -- current timestamp
EXTRACT(YEAR FROM date_col)             -- get year
DATE_PART('month', date_col)            -- get month
DATE_TRUNC('month', date_col)           -- start of month
TO_CHAR(date_col, 'YYYY-MM')           -- format
TO_DATE('2024-01-15', 'YYYY-MM-DD')    -- parse

-- Arithmetic
date_col + INTERVAL '1 day'            -- add 1 day
date_col - INTERVAL '30 days'          -- subtract 30 days
date1 - date2                           -- difference in days (integer)
AGE(date1, date2)                       -- interval difference`
  },
  {
    title: "NULL Handling",
    category: "NULLs",
    code: `-- Check
col IS NULL
col IS NOT NULL

-- Replace
COALESCE(col, default_value)
COALESCE(col1, col2, col3)   -- first non-NULL

-- Safe comparison
col IS DISTINCT FROM value     -- NULL-safe !=
col IS NOT DISTINCT FROM value -- NULL-safe =

-- Avoid: = NULL, != NULL (always returns NULL!)

-- Safe NOT IN alternative:
WHERE NOT EXISTS (SELECT 1 FROM t WHERE ...)
-- instead of: WHERE col NOT IN (subquery)`
  },
  {
    title: "Common Patterns",
    category: "Patterns",
    code: `-- Anti-join (find non-matching)
LEFT JOIN b ON ... WHERE b.id IS NULL

-- Top N per group
DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC) AS rnk
... WHERE rnk <= N

-- First per group (PostgreSQL)
SELECT DISTINCT ON (group_col) *
FROM table ORDER BY group_col, date_col

-- Running total
SUM(val) OVER (ORDER BY date_col)

-- Percentage
ROUND(100.0 * COUNT(*) FILTER (WHERE cond) / COUNT(*), 2)

-- Swap values
CASE WHEN val = 'a' THEN 'b' ELSE 'a' END

-- Delete duplicates
DELETE FROM t WHERE id NOT IN (SELECT MIN(id) FROM t GROUP BY col)`
  },
  {
    title: "Type Casting (PostgreSQL)",
    category: "Types",
    code: `-- PostgreSQL :: syntax
'42'::integer
'3.14'::numeric
42::text
'2024-01-15'::date

-- CAST syntax (standard)
CAST('42' AS integer)
CAST(col AS numeric(10,2))

-- Force decimal division
10::numeric / 3          -- 3.333...
10 / 3                    -- 3 (integer!)

-- ROUND needs numeric in PG
ROUND(AVG(col)::numeric, 2)`
  },
  {
    title: "Subquery Locations",
    category: "Subqueries",
    code: `-- In WHERE (scalar)
WHERE salary > (SELECT AVG(salary) FROM emp)

-- In WHERE (list)
WHERE id IN (SELECT id FROM other_table)

-- In FROM (derived table — needs alias!)
FROM (SELECT ... ) AS sub

-- In SELECT (scalar)
SELECT name, (SELECT COUNT(*) FROM orders WHERE user_id = u.id)
FROM users u

-- CTE (preferred over deep nesting)
WITH cte AS (SELECT ... )
SELECT * FROM cte WHERE ...`
  },
  {
    title: "Regex (PostgreSQL)",
    category: "Regex",
    code: `-- POSIX operators
col ~  'pattern'    -- case-sensitive match
col ~* 'pattern'    -- case-insensitive match
col !~ 'pattern'    -- NOT match (case-sensitive)
col !~* 'pattern'   -- NOT match (case-insensitive)

-- Common patterns
'^A'                 -- starts with A
'son$'               -- ends with son
'^[A-Z]'             -- starts with uppercase
'[0-9]{3}'           -- three digits
'^[A-Za-z0-9._-]+$'  -- alphanumeric with ._-

-- LIKE (simpler)
col LIKE 'A%'        -- starts with A
col LIKE '%son'      -- ends with son
col LIKE '_a%'       -- 2nd char is 'a'
col ILIKE '%john%'   -- case-insensitive (PG only)`
  },
  {
    title: "PostgreSQL Specifics",
    category: "PostgreSQL",
    code: `-- DISTINCT ON (first per group)
SELECT DISTINCT ON (user_id) * FROM orders
ORDER BY user_id, date DESC;

-- FILTER clause
COUNT(*) FILTER (WHERE condition)

-- ILIKE (case-insensitive LIKE)
WHERE name ILIKE '%john%'

-- NULLS FIRST / LAST
ORDER BY col NULLS LAST

-- :: type casting
value::numeric

-- RETURNING clause
DELETE FROM t WHERE id = 1 RETURNING *;
INSERT INTO t (...) VALUES (...) RETURNING id;

-- generate_series
SELECT generate_series('2024-01-01'::date, '2024-12-31'::date, '1 month');

-- Boolean type
SELECT * FROM t WHERE is_active;  -- no = TRUE needed`
  }
];
