## blogger

Blogger is a socila media application that allows you to create and account, write a blog, upload image and publish you blog based on blog category,eg Science, technology, arts etc.
user are able to modify there own project that they themselve wrote 

#### Technology
        - node express
        - crypto
        - React
        - Posgress Sql
        - Html
        - SCSS
#### Architecture 

Front End (React, Javascript, Html,scss) >> API node express >> Storage Postgress Sql

## Database usage

`GET /api/posts/all` returns up to 10 posts, ordered by descending ID. Pass
`before` as the last post ID to request the next page, and optionally pass
`cat` to filter by category. The response remains an array.

The PostgreSQL pool defaults to three connections per API process. Set the
positive integer `DB_POOL_MAX` to adjust this for your database and number of
API instances. Monitor database RAM and connections; these settings do not
guarantee that an out-of-memory condition cannot occur.

## Images

#### Login Page

<img src="./clientpoint/src/Assets/login.png" width="50%">

#### Home Page

<img src="./clientpoint/src/Assets/home.png" width="50%">

#### Create a New Blog

<img src="./clientpoint/src/Assets/Createblog.png" width="50%">

#### Edit a Blog

<img src="./clientpoint/src/Assets/Edit Blog.png" width="50%">

#### Read Blog

<img src="./clientpoint/src/Assets/Single.png" width="50%">

