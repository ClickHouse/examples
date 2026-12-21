CREATE TABLE default.events
(
    account_id UInt32,
    event_name String,
    event_time DateTime('UTC')
)
ENGINE = MergeTree
ORDER BY (event_name, event_time, account_id);

INSERT INTO default.events VALUES
    (1, 'export', '2026-05-27 12:00:00'),
    (1, 'export', '2026-05-31 23:59:59'),
    (1, 'login',  '2026-06-02 09:00:00'),
    (1, 'export', '2026-06-08 00:00:00'),
    (2, 'export', '2026-05-25 00:00:00'),
    (2, 'export', '2026-06-01 00:00:00'),
    (3, 'export', '2026-05-28 10:00:00'),
    (4, 'login',  '2026-05-29 11:00:00');

CREATE USER reader IDENTIFIED WITH sha256_password BY 'local-demo';
GRANT SELECT ON default.events TO reader;
