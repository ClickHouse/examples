CREATE TABLE accounts (
    id integer PRIMARY KEY,
    name text NOT NULL,
    plan text NOT NULL
);

INSERT INTO accounts VALUES
    (1, 'Acorn', 'paid'),
    (2, 'Birch', 'paid'),
    (3, 'Cedar', 'free'),
    (4, 'Dune', 'paid');

CREATE ROLE reader LOGIN PASSWORD 'local-demo';
GRANT SELECT ON accounts TO reader;
