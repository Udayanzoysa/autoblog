# Backup and Restore

A complete backup includes a PostgreSQL dump and a separate copy of the upload directory. PostgreSQL contains the media records and URLs, and local storage contains the file contents. For production Compose, follow the [server backup commands](./server-deployment-guide.md#backups) for the database and the `storage_data` volume.

## Back up a local instance

Use PostgreSQL client tools. This example assumes the default local database address and name. Adjust the connection flags for your environment.

```sh
pg_dump -h 127.0.0.1 -p 5433 -U autoblog -d autoblog -Fc -f autoblog.dump
```

Copy the directory configured by `STORAGE_PATH`, which defaults to the repository's `storage/` directory when launched via the API workspace scripts. Store the copy alongside its database dump.

## Verify a restore locally

Create an empty database and restore the dump into it. The example assumes the local PostgreSQL role can create databases.

```sh
createdb -h 127.0.0.1 -p 5433 -U autoblog autoblog_restore
pg_restore -h 127.0.0.1 -p 5433 -U autoblog -d autoblog_restore autoblog.dump
```

Point a local API instance at that database and the restored media directory. Check `/api/v1/health`, open a published post, and verify that its upload URL serves the restored file.

The [backup module specification](../modules/backup.md) and [admin backup workflow](../workflows/database-backup.md) describe the planned in-app backup controls.
