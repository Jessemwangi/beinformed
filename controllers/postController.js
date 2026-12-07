"use strict";
const { msDb ,psPool} = require("../db/dbconnect");
const db = psPool;
const jwt = require("jsonwebtoken");
const { getImageUrl } = require( "../utilities/utilities" );
const getPosts = async (req, res) => {
  const { cat, before } = req.query;
  if ((cat !== undefined && typeof cat !== "string") ||
      (before !== undefined && (typeof before !== "string" || !/^[1-9]\d*$/.test(before) || Number(before) > 2147483647))) {
    return res.status(400).json("Invalid category or pagination cursor");
  }
  try {
    const params = [];
    const conditions = [];
    if (cat) {
      params.push(cat);
      conditions.push(`c.name = $${params.length}`);
    }
    if (before) {
      params.push(Number(before));
      conditions.push(`p.id < $${params.length}`);
    }
    const where = conditions.length ? `where ${conditions.join(" and ")}` : "";
    const q = `select p.id,p.title,p.description,p.image,p.update_on,p.uid,p.cat_id,p.datecreated, u.id as userID,u.username,u.image as userImage,c.catId,c.name as category from posts p join category c on p.cat_id = c.catid join users u on u.id=p.uid ${where} order by p.id desc limit 10`;
    const data = await psPool.query(q, params);
    const posts = await Promise.all(data.rows.map(async (post) => ({
      ...post,
      imageurl: await getImageUrl(post.image),
    })));
    return res.status(200).json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    return res.status(500).json("Error fetching posts");
  }
};

const addPost =  (req, res) => {

 
  try {
    const token = req.cookies.access_token;
  
    if (!token) return res.status(401).json("Not Authenticated!");
    jwt.verify(token, process.env.API_KEY, (err, userInfo) => {
      if (err){
console.log(err)
      return res.status(403).json("Authentication token Not Valid");
      }
   
      const q = "INSERT INTO posts (title, description, image, cat_id, uid) VALUES ($1, $2, $3, $4, $5) RETURNING id";
      const q2 = "INSERT INTO postsStatus (postId, statusId, createdBy, publishedBy) VALUES ($1, $2, $3, $4)";

      const postParams = [
        req.body.title,
        req.body.description,
        req.body.image,
        req.body.CatID,
        userInfo.id,
      ];

      db.query(q, postParams, async (err, data) => {
        if (err) {
          console.log(err)
          return res.status(500).json("cannot insert the data query 1");
        }  
       
          const insertedId =  data.rows[0].id;
          if (insertedId ) {
            const postStatusParams = [
              insertedId,
              req.body.statusId,
              userInfo.id,
              userInfo.id,
            ];
            db.query(q2, postStatusParams, (err, data) => {
              if (err) {
                console.log(err);
                db.query(
                  "DELETE FROM posts WHERE id = ($1)",
                  [insertedId],
                  () => {}
                );
                return res.status(500).json("An error occured creating post status details, reverted back ....");
              } else {
                return res.status(200).json("Post Successful Created");
              }
            });
          } else {
            console.log(err);
            db.query("delete from posts where id=($1)", [insertedId], () => {});
            return res
              .status(500)
              .json("Failed to retrieve inserted post ID. reverting back ...");
          }
        
      });
    });
  } catch (error) {
    res.json(error);
  }
};

const getPost = (req, res) => {
  try {
    const q =
    "select p.id,p.title,p.description,p.image,p.update_on,p.uid,p.cat_id,p.datecreated, u.id as userID,u.username,u.image as userImage,c.catId,c.name as category from posts p join category c on p.cat_id = c.catId join users u on u.id=p.uid where p.id = $1 order by p.id Desc";
  db.query(q, [req.params.id], async (err, data) => {
    if (err){
console.log(err)
return res.status(500).json(err);
    } 
    const imageurl = await getImageUrl(data.rows[0].image)
     res.status(200).json({...data.rows[0],imageurl} );
  });
  } catch (error) {
    console.log(error)
  }

};

// const deletePost = (req, res) => {

// };

const deleteData = (req, res) => {
  const token = req.cookies.access_token;
  if (!token) return res.status(401).json("Not Authenticated!");

  jwt.verify(token, process.env.API_KEY, (err, userInfo) => {
    if (err) return res.status(403).json("Authentication token Not Valid!");

    const q = "delete from posts where id = $1 and uid = $2";
    db.query(q, [req.params.id, userInfo.id], (err, data) => {
      if (err) {
        return res.status(403).json("You can delete only you post!");
      } else {
        return res.status(200).json(`Delete record with id ${req.params.id}`);
      }
    });
  });
};

const putPost = (req, res) => {
  const token = req.cookies.access_token;
  if (!token) return res.status(401).json("Not Authenticated!");

  jwt.verify(token, process.env.API_KEY, (err, userInfo) => {
    if (err) return res.status(403).json("Authentication token Not Valid!");
    const q = "UPDATE posts SET title = $1, description = $2, image = $3, cat_id = $4 WHERE id = $5 AND uid = $6";
    const params = [
      req.body.title,
      req.body.description,
      req.body.image,
      req.body.CatID,
      req.params.id,
      userInfo.id,
    ];
    
    db.query(q, params, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json(err);
      }
      return res.status(200).json("post updated successful");
    });
  });
};

const updatePost = (req, res) => {
  res.json("GET request to the homepage");
};
module.exports = {
  addPost,
  getPosts,
  getPost,
  deleteData,
  putPost,
  updatePost,
};
