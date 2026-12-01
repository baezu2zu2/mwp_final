const express = require('express')
const router = express.Router()
router.route('/reg')
.get((req, res) => {
    res.render('register')
})
.post(async(req, res) => {
    const {userid, passwd, name, email} = req.body
    if(!userid || !passwd, !name || !email){
        return res.status(400).send('필수값이 입력되지 않았습니다.')
    }

    const dbConn = require('../db/dbconnect')

    try{
        let sql = `select * from user where userid='${userid}'`
        let [rows] = await dbConn.query(sql)
        if(rows.length > 0){
            console.error('중복 아이디')
            return res.render('register_res', {error: true, msg: '이미 사용중인 아이디 입니다.'})
        }
    }catch(err){
        console.error('쿼리 실행 오류:', err)
        return res.status(400).send('쿼리 실행 오류')
    }

    try{
        let sql = `insert into user values('${userid}', password('${passwd}'), '${name}', '${email}', now())`
        let [results] = await dbConn.query(sql)
        console.log('사용자 등록 성공:', results)
        return res.render('register_res', {error:false, name: name})
    }catch(err){
        console.error('쿼리 실행 오류:', err)
        return res.status(400).send('쿼리 실행 오류')
    }
})

router.route('/login')
.get((req, res) => {
    res.render('login')
})
.post(async(req, res) => {
    const {userid, passwd} = req.body;

    if(!userid || !passwd){
        return res.status(400).send('필수값이 입력되지 않았습니다.')
    }

    const dbConn = require('../db/dbconnect')

    try{
        let sql = `select * from user where userid='${userid}' and passwd=password('${passwd}')`
        let [rows] = await dbConn.query(sql)
        if( rows.length == 0 ){
            console.error('로그인 오류')
            return res.render('login_res', {error:true, msg:'아이디 또는 비밀번호가 일치하지 않습니다'})
        }
        console.log('사용자 로그인:', userid)
        let name = rows[0].name
        req.session.userid = userid
        req.session.name = name
        return res.render('login_res', {error: false, name: name})
    }catch(err){
        console.error('쿼리 실행 오류:', err)
        return res.status(400).send('쿼리 실행 오류')
    }
})

router.route('/info')
.get((req, res) => {
    let userid = req.session.userid
    let name = req.session.name
    if( !userid || !name ){
        return res.status(401).send('로그인이 필요합니다.')
    }
    return res.status(200).send(`사용자 정보: ${userid} / ${name}`)
})
.post(async(req, res) => {

})

module.exports = router