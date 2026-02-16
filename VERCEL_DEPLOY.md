# Deploying to Vercel

This project is configured for deployment on Vercel. Follow these steps to deploy.

## 1. Prepare Static Files

Since Vercel's Python runtime is read-only, you need to collect static files (like admin CSS) locally and commit them.

Run the following command in your terminal:

```bash
py manage.py collectstatic --noinput
```

This will create a `staticfiles` folder.

## 2. Commit Changes

Add the new configuration files and the `staticfiles` folder to git:

```bash
git add .
git commit -m "Configure for Vercel deployment"
```

## 3. Deploy

### Option A: Via GitHub (Recommended)
1. Push your code to a GitHub repository.
2. Log in to Vercel and "Add New Project".
3. Import your repository.
4. Vercel should automatically detect the `vercel.json` configuration.
5. Click **Deploy**.

### Option B: Via Vercel CLI
If you have the Vercel CLI installed:

```bash
vercel
```

## Important Notes

- **Database**: The project uses SQLite (`db.sqlite3`). On Vercel, the filesystem is read-only (except `/tmp`), so the database will be ephemeral or read-only. Any data added (like new graph edges) will be lost on redeployment or when the serverless function cold-starts. For a permanent database, consider setting up Vercel Postgres or an external database and updating `DATABASES` in `django_ens/settings.py`.
- **Environment Variables**: Set `DEBUG=0` in your Vercel project settings for production security.
