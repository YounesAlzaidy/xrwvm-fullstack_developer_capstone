# fullstack_developer_capstone

The first module of the Best Cars dealership capstone includes the Django homepage, About Us, Contact Us, and session-based account pages.

## Run locally

Build the React client from `server/frontend` before starting Django.

```sh
npm ci
npm run build
```

From the `server` directory, activate a Python virtual environment and run:

```sh
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Open [Home](http://127.0.0.1:8000/), [About Us](http://127.0.0.1:8000/about/), or [Contact Us](http://127.0.0.1:8000/contact/).

For a forwarded lab URL, set `DJANGO_ALLOWED_HOSTS` to its hostname and `DJANGO_CSRF_TRUSTED_ORIGINS` to its HTTPS origin, with no trailing slash. Both settings accept comma-separated values. A shared environment should provide `DJANGO_SECRET_KEY` outside source control.

The showroom image is part of the IBM starter. Staff profiles are fictional and use illustrative [Pexels stock photography](https://www.pexels.com/license/) from [portrait 415829](https://www.pexels.com/photo/415829/), [portrait 8911627](https://www.pexels.com/photo/8911627/), and [portrait 774909](https://www.pexels.com/photo/774909/). Contact information is illustrative.

## Accounts

[Log in](http://127.0.0.1:8000/login/) or [register](http://127.0.0.1:8000/register/). The Django JSON endpoints are `POST /djangoapp/login`, `POST /djangoapp/register`, and `POST /djangoapp/logout`. Django sessions and CSRF protection apply to all three. To create a local admin, use `python manage.py createsuperuser` and open [Django admin](http://127.0.0.1:8000/admin/). Keep local credentials and the SQLite database out of Git.
