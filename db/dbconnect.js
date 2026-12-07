"use strict";

const  {Pool}= require('pg')
const mysql = require("mysql");
const  {Client}  = require("pg");

const {MSQLDbConfigs,PSQLDbConfigs} = require( './dbConfig' );
//   const    = require("./dbConfig");
// const dbConfigs =require('./dbConfig.json')

const msDb = mysql.createConnection(MSQLDbConfigs);


//
 const poolMax = process.env.DB_POOL_MAX === undefined ? 3 : Number(process.env.DB_POOL_MAX);
 if (!Number.isInteger(poolMax) || poolMax < 1) {
   throw new Error("DB_POOL_MAX must be a positive integer");
 }
 const psPool = new Pool({ ...PSQLDbConfigs, max: poolMax })
 const psDb =  new Client(PSQLDbConfigs)


module.exports = {msDb ,psPool,psDb}