const express = require('express')
const app = express()
const cors = require('cors')
const bodyparser = require("body-parser")
require('dotenv').config()
const mongoose = require('mongoose')

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })

app.use(bodyparser.urlencoded({extended: false}))

const Schema = mongoose.Schema;
const exercise = new Schema({
	username: String,
  description: String,
  duration: Number,
  date: String,
  id: String,
  ldate: Number
})

const Exercise = mongoose.model("Exercise", exercise);

const user = new Schema({
  username: String
})

const User = mongoose.model("User", user);

const log = new Schema({
  username: { type: String, required: true },
  count: Number,
  log:[{description:String,duration:Number,date:String}]
})



app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

app.post("/api/users", function(req,res){
	//console.log(req.body.username)
	var usr = req.body.username
	var nuevoUsuario = new User({username:usr})
	/*nuevoUsuario.save().then(function(data){
		console.log(data)
	})*/
	nuevoUsuario.save(function(err,data){
		if(err) return console.error(err);
		//console.log(data)
		res.json({username:data.username,_id:data._id})
	})
	
})

app.get("/api/users",function(req,res){
	User.find({},{username: 1, _id:1},function(err,data){
		//console.log(data)
		res.json(data)
	})
})

app.post("/api/users/:_id/exercises", function(req,res){
	//console.log(req.body)
	//console.log(req.params)
	var des = req.body.description
	var dur = req.body.duration
	var fecha = new Date(Date.now())
	if(typeof req.body.date != "undefined" || req.body.date == "")
	{
		fecha = new Date(req.body.date)
		console.log("aa")
	}
	//console.log(fecha.toDateString())
	User.find({_id:req.params._id},{username: 1, _id:1},function(req,res1){
		//console.log(res1)
		var usr = res1[0].username
		var idd = res1[0]._id
		var nuevoEjercicio = Exercise({username:usr,description: des, duration: dur, date: fecha.toDateString(),id:idd,ldate:fecha.valueOf()})
		nuevoEjercicio.save(function(err,data1){
			if(err) return console.error(err);
			//console.log(data1)
			res.json({
				username: data1.username,
				description: data1.description,
				duration: data1.duration,
				date: data1.date,
				_id: data1.id
				})
			//res.end("e")
		})
	})
	//res.end("aa")
})

app.get("/api/users/:_id/logs",function(req,res){
	console.log(req.params._id)
	console.log(req.query)
	var limite = 0
	var des = new Date(req.query.from)
	var has = new Date(req.query.to)
	console.log(req.url)
	if(typeof req.query.limit !="undefined")
	{
		limite = parseInt(req.query.limit)
	}
	console.log(des.valueOf())
	console.log(has.valueOf())
	User.find({_id:req.params._id},{username: 1, _id:1},function(err,res1){
		//console.log(res1)
		if(typeof req.query.from !="undefined"){
		Exercise.find({id:req.params._id},{description:1,duration:1,date:1}).limit(0).where("ldate").gte(des.valueOf()).lte(has.valueOf()).exec(function(err1,data){//function(err1,data){
			res.json({username:res1[0].username,count:data.length,_id:req.params.id,log:data})
		})
		}
		else{
			Exercise.find({id:req.params._id},{description:1,duration:1,date:1}).limit(limite).exec(function(err1,data){//function(err1,data){
			res.json({username:res1[0].username,count:data.length,_id:req.params.id,log:data})
		})
		}
		})
	//res.end("2")
})

631324800000
631411200000
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
