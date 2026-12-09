# create a db user with no bypass role

## local

```
CREATE ROLE docguard_app WITH
    LOGIN
    PASSWORD 'change-me-strong-password'
    NOSUPERUSER
    NOBYPASSRLS
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION;
```

## live

```
CREATE ROLE docguard_app WITH
    LOGIN
    PASSWORD 'change-me-strong-password'
    NOSUPERUSER
    NOBYPASSRLS
    NOCREATEDB
    NOCREATEROLE;
```
