# fullstack_developer_capstone

The first module of the Best Cars dealership capstone includes the Django homepage, About Us, and Contact Us pages.

## Run locally

From the `server` directory, activate a Python virtual environment and run:

```sh
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Open [Home](http://127.0.0.1:8000/), [About Us](http://127.0.0.1:8000/about/), or [Contact Us](http://127.0.0.1:8000/contact/).

For a forwarded lab URL, set `DJANGO_ALLOWED_HOSTS` to its hostname and `DJANGO_CSRF_TRUSTED_ORIGINS` to its HTTPS origin, with no trailing slash. Both settings accept comma-separated values. A shared environment should provide `DJANGO_SECRET_KEY` outside source control.

The showroom image is part of the IBM starter. Staff profiles are fictional and use illustrative [Pexels stock photography](https://www.pexels.com/license/) from [portrait 415829](https://www.pexels.com/photo/415829/), [portrait 8911627](https://www.pexels.com/photo/8911627/), and [portrait 774909](https://www.pexels.com/photo/774909/). Contact information is illustrative.
