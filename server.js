var express = require("express");
const fileUpload = require("express-fileupload");

let app = express();

app.get("/", function (req, resp) {
    let path = __dirname + "/public/index.html";
      resp.sendFile(path);
})
app.get("/donor", function (req, resp) {
         let path = __dirname + "/public/donor-dash.html";
 resp.sendFile(path);
})
app.get("/needy", function (req, resp) {
        let path = __dirname + "/public/needy-dash.html";
 resp.sendFile(path);
})
app.get("/ngo", function (req, resp) {
        let path = __dirname + "/public/ngo-dash.html";
 resp.sendFile(path);
})
app.get("/users", function (req, resp) {
        let path = __dirname + "/public/users-masters.html";
 resp.sendFile(path);
})

app.use(express.static("public"));

app.listen(2005, function () {
    console.log("server started...");
})
let fileuploader = require("express-fileupload");
app.use(fileuploader());


var cloudinary = require("cloudinary").v2;
require("dotenv").config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY
});


let mysql = require("mysql2");
let url = process.env.AIVEN_URL;
let mysqlCon = mysql.createConnection({ uri: url, dataString: true });
mysqlCon.connect(function (err) {
    if (err == null) {
        console.log("aiven connection established sucessfully");
    }
    else {
        console.log("xxxxxxx" + err.message + "xxxxxxxxxxxxxxx");
    }
})

app.use(express.urlencoded({ extended: true }))

//===========signup=========================
app.post("/do-signup", function (req, resp) { //ajax se aya in req object
    let emailid = req.body.emailAJAX;
    let pwd = req.body.passAJAX;
    let user = req.body.userAJAX;
    let status = 1;
    mysqlCon.query("insert into users value(?,?,?,?)", [emailid, pwd, user, status], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
//===============login==============================
app.post("/login", function (req, resp) {
    let emailid = req.body.emailAJAX;
    let pwd = req.body.passAJAX;
    mysqlCon.query("select * from users where emailid=? and pwd=? and status=1", [emailid, pwd], function (err, table) {
        if (err == null) {
            console.log(table);
            if (table.length == 1) {
                resp.send(table[0].usertype);
            }
            else
                resp.send("Invalid emailid or password");
        }
        else
            resp.send(err.message);
    })
})
//===================NGO===============================================================================================
//=============================register======================================================================================================================================
app.post("/completeRegisteration", async function (req, resp) { //ajax se aya in req object
    let proofpic = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.proofpic.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.proofpic.mv(fullPath);
        await cloudinary.uploader.upload(fullPath).then(function (picurlresult) {//jo cloud pic ka url bhejega woh ismien ayega
            proofpic = picurlresult.url;
        });
    }
    else
        console.log("no pic");


    let emailid = req.body.emailid;
    let ngoName = req.body.ngoname;
    let ngoType = req.body.ngotype;
    let ngoReg = req.body.ngoRegno;
    let address = req.body.Address;
    let city = req.body.inputCity;
    let persidentName = req.body.President;
    let contactNo = req.body.contact;
    let websiteLink = req.body.website;

    mysqlCon.query("insert into NGOregistration value(?,?,?,?,?,?,?,?,?,?)", [emailid, ngoName, ngoType, ngoReg, address, city, persidentName, contactNo, proofpic, websiteLink], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
//=======================fetch==============================================================
app.post("/fetch-Record-ngo", function (req, resp) {
    let emailid = req.body.emailngoAJAX;
    mysqlCon.query("select * from NGOregistration where emailid=?", [emailid], function (err, table) {
        if (err == null) {
            console.log(table);
            if (table.length == 1) {
                resp.send(table[0]);
            }
            else
                resp.send("invalid id");
        }
        else
            resp.send(err.message);
    })
})
//=========================update========================================
app.post("/update_ngo", async function (req, resp) { //ajax se aya in req object
    let proofpic = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.proofpic.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.proofpic.mv(fullPath);
        await cloudinary.uploader.upload(fullPath).then(function (picurlresult) {//jo cloud pic ka url bhejega woh ismien ayega
            proofpic = picurlresult.url;
        });
    }
    else
        proofpic = req.body.hdn;


    let ngoName = req.body.ngoname;
    let ngoType = req.body.ngotype;
    let ngoReg = req.body.ngoRegno;
    let address = req.body.Address;
    let city = req.body.inputCity;
    let persidentName = req.body.President;
    let contactNo = req.body.contact;
    let websiteLink = req.body.website;


    mysqlCon.query(" update NGOregistration set ngoname=?,ngotype=?, regNo=? , address=?, city=?,president =?, contact=?, proofpic=?,website =? ", [ngoName, ngoType, ngoReg, address, city, persidentName, contactNo, proofpic, websiteLink], function (err) {
        if (err == null) {
            resp.send("record updated successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})


// =========================DONOR=====================================================================================
//======================register======================================================
app.post("/register_donor", function (req, resp) { //ajax se aya in req object

    let emailid = req.body.emaildonor
    let name = req.body.namedonor
    let adhaarno = req.body.adhaardonor
    let pincode = req.body.pindonor
    let city = req.body.citydonor
    let address_donor = req.body.addressdonor
    let contact_donor = req.body.contactdonor
    let fromtime = req.body.fromtimedonor
    let totime = req.body.totimedonor


    mysqlCon.query("insert into DONORregistration value(?,?,?,?,?,?,?,?,?)", [emailid, name, adhaarno, pincode, city, address_donor, contact_donor, fromtime, totime], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
//=========================fetch==============================================
app.post("/fetch-Record-donor", function (req, resp) {
    let emailid = req.body.emaildonor;
    mysqlCon.query("select * from DONORregistration where emailid=?", [emailid], function (err, table) {
        if (err == null) {
            console.log(table);
            if (table.length == 1) {
                resp.send(table[0]);
            }
            else
                resp.send("invalid id");
        }
        else
            resp.send(err.message);
    })
})
//=======================================update==========================================
app.post("/update_donor", function (req, resp) { //ajax se aya in req object

    let name = req.body.namedonor
    let adhaarno = req.body.adhaardonor
    let pincode = req.body.pindonor
    let region = req.body.regiondonor
    let address_donor = req.body.addressdonor
    let contact_donor = req.body.contactdonor
    let fromtime = req.body.fromtimedonor
    let totime = req.body.totimedonor
    // create table DONORregistration(emailid varchar(20) primary key, name varchar(20),adhaar int,pincode int,region varchar(30),district varchar(30),address varchar(200),contact int, fromtime varchar(10),totime varchar(10));
    mysqlCon.query(" update DONORregistration set name=?,adhaar=?, pincode=? , region=?,address =?, contact=?,fromtime =?,totime=? ", [name, adhaarno, pincode, region, address_donor, contact_donor, fromtime, totime], function (err) {
        if (err == null) {
            resp.send("record updated successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
//==============================avial-medicine=======================================================================
app.post("/avail-medicine", async function (req, resp) { //ajax se aya in req object
    //    create table avail_med(emailid varchar(20) primary key, medname varchar(30), power int,company varchar(20),quantity int,packing varchar(30), expiry date);
    let medpic = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.medpic.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.medpic.mv(fullPath);
        await cloudinary.uploader.upload(fullPath).then(function (picurlresult) {//jo cloud pic ka url bhejega woh ismien ayega
            medpic = picurlresult.url;
        });
    }
    else
        console.log("no pic");



    let emailid = req.body.emailid
    let medname = req.body.medname
    let power = req.body.power
    let company = req.body.company
    let quantity = req.body.quantity
    let packaging = req.body.packing
    let expiry = req.body.doe



    mysqlCon.query("insert into avail_med value(null,?,?,?,?,?,?,?,?)", [emailid, medname, power, company, quantity, packaging, expiry, medpic], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
//=================avail-equipment===================================================================
app.post("/avail-equipment", async function (req, resp) {
    let eqpic = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.eqpic.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.eqpic.mv(fullPath);
        await cloudinary.uploader.upload(fullPath).then(function (picurlresult) {
            eqpic = picurlresult.url;
        });
    }
    else
        console.log("no pic");



    let emailid = req.body.emailid
    let category = req.body.eqcategory

    mysqlCon.query("insert into avail_eq value(null,?,?,?)", [emailid, category, eqpic], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
// ==========================================needy=========================================================
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API);//add your own API key


const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

async function frontofAdhaar(imgurl) {
    const myprompt = "Read the text on picture and tell all the information in adhaar card and give output STRICTLY in JSON format {adhaar_number:'', name:'', gender:'', dob: ''}. Dont give output as string."
    const imageResp = await fetch(imgurl)
        .then((response) => response.arrayBuffer());

    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageResp).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())

    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData

}
//=====================================

async function rearofAdhaar(imgurl) {
    const myprompt = "Read the text on picture and tell all the information in adhaar card and give output STRICTLY in JSON format {address:''}. Dont give output as string."
    const imageResp = await fetch(imgurl)
        .then((response) => response.arrayBuffer());

    const result = await model.generateContent([
        {
            inlineData: {
                data: Buffer.from(imageResp).toString("base64"),
                mimeType: "image/jpeg",
            },
        },
        myprompt,
    ]);
    console.log(result.response.text())

    const cleaned = result.response.text().replace(/```json|```/g, '').trim();
    const jsonData = JSON.parse(cleaned);
    console.log(jsonData);

    return jsonData

}



app.post("/needy-details", async function (req, resp) {
    let front_adhaar;
    let msg = "File not Uploaded";
    let front = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.front.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.front.mv(fullPath);
        msg = "Uploaded Successfully";

        await cloudinary.uploader.upload(fullPath).then(async function (frontUrlResult) {
            front = frontUrlResult.url;   //will give u the url of ur pic on cloudinary server
            // console.log("************")
            // console.log(front);
            front_adhaar = await frontofAdhaar(front);
            //  console.log(front_adhaar);
            // resp.send(front_adhaar);

        });

    }
    let rear_adhaar;
    let msg2 = "File not Uploaded";
    let rear = "nopic.jpg";
    if (req.files != null) {
        let fileName = req.files.rear.name;
        let fullPath = __dirname + "/uploads/" + fileName;
        await req.files.rear.mv(fullPath);
        msg2 = "Uploaded Successfully";

        await cloudinary.uploader.upload(fullPath).then(async function (rearUrlResult) {
            rear = rearUrlResult.url;   //will give u the url of ur pic on cloudinary server
            // console.log("************")
            // console.log(rear);
            rear_adhaar = await rearofAdhaar(rear);
            //  console.log(rear_adhaar);
            // resp.send(rear_adhaar);*/

        });

    }
    let eamilid = req.body.emailid;
    let contact = req.body.needy_contact;
    let adhaar_number = front_adhaar.adhaar_number;
    let name = front_adhaar.name;
    let gender = front_adhaar.gender;
    let dob = front_adhaar.dob;
    let address = rear_adhaar.address;

    mysqlCon.query("insert into needy_details value(?,?,?,?,?,?,?)", [eamilid, contact, adhaar_number, name, gender, dob, address], function (err) {
        if (err == null) {
            resp.send("record saved successfully");
        }

        else {
            resp.send(err.message);
        }
    })



})
//===========================================================
app.post("/doshowall", function (req, resp) {
    mysqlCon.query("Select * from users", function (err, result) {
        if (err == null) {
            resp.send(result);
        }
        else
            resp.send(err.message)
    })
})
//================================================================
app.get("/doRemove", function (req, resp) {

    mysqlCon.query("delete from users where emailid=?", [req.query.txtEmail], function (err, result) {

        if (err == null) {
            //affctedrows==1 means 1 row is deleted....
            if (result.affectedRows == 1) {
                resp.send("deleted sucessfully")
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }

    })
})


//=====================================================

app.get("/doBlock", function (req, resp) {
    let emailid = req.query.txtEmail;
    let status = 0;
    mysqlCon.query("update users set status=? where emailid=?", [status, emailid], function (err, result) {
        if (err == null) {
            resp.send("blocked successfully");
        }

        else {
            resp.send(err.message);
        }

    })
})
//============================================================
app.get("/doResume", function (req, resp) { //ajax se aya in req object
    let emailid = req.query.txtEmail;
    let status = 1;

    mysqlCon.query(" update users set status=? where emailid=? ", [status, emailid], function (err) {
        if (err == null) {
            resp.send("resume successfully");
        }

        else {
            resp.send(err.message);
        }
    })
})
app.get("/doshowall_ngo", function (req, resp) {
    mysqlCon.query("Select * from NGOregistration", function (err, result) {
        if (err == null) {
            resp.send(result);
        }
        else
            resp.send(err.message)
    })
})
//===================med_manager====================================================
app.get("/doshowall_medicine", async function (req, resp) {
    console.log("Email received:", req.query.txtEmail);

    mysqlCon.query("Select * from avail_med where emailid=? ", [req.query.txtEmail], function (err, result) {
        if (err == null) {
            //affctedrows==1 means 1 row is deleted....
            if (result.length >= 1) {
                resp.send(result)
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }
    })
})

app.get("/doRemove_med", function (req, resp) {

    mysqlCon.query("delete from avail_med where rid=?", [req.query.rid], function (err, result) {

        if (err == null) {
            //affctedrows==1 means 1 row is deleted....
            if (result.affectedRows == 1) {
                resp.send("deleted sucessfully")
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }

    })
})
//================================equipment manager=========================================================================
app.get("/doshowall_eq", async function (req, resp) {
    mysqlCon.query("Select * from avail_eq where emailid=?", [req.query.txtEmail], function (err, result) {
        if (err == null) {
            if (result.length >= 1) {
                resp.send(result)
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }

    })
})

app.get("/doRemove_eq", function (req, resp) {

    mysqlCon.query("delete from avail_eq where rid=?", [req.query.rid], function (err, result) {

        if (err == null) {
            //affctedrows==1 means 1 row is deleted....
            if (result.affectedRows == 1) {
                resp.send("deleted sucessfully")
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }

    })
})
//==============================================================================================================

app.get("/doRemove_eq", function (req, resp) {

    mysqlCon.query("delete from avail_eq where rid=?", [req.query.rid], function (err, result) {

        if (err == null) {
            //affctedrows==1 means 1 row is deleted....
            if (result.affectedRows == 1) {
                resp.send("deleted sucessfully")
            }
            else
                resp.send("invalid email id");
        }
        else {
            resp.send(err.message);
        }

    })
})
//===================searching============================
app.get("/fetchcities", function (req, resp) {

    mysqlCon.query("Select distinct city from DONORregistration", function (err, result) {

        if (err == null) {
            resp.send(result)
        }


        else {
            resp.send(err.message);
        }

    })
})

app.get("/fetchcategories", function (req, resp) {

    mysqlCon.query("Select distinct eqcategory from avail_eq", function (err, result) {

        if (err == null) {
            resp.send(result)
        }


        else {
            resp.send(err.message);
        }

    })
})

app.get("/dofindequipments", function (req, resp) {
    mysqlCon.query("Select DONORregistration.emailid, DONORregistration.city,avail_eq.eqcategory,avail_eq.picurl FROM DONORregistration INNER JOIN avail_eq ON  DONORregistration.emailid=avail_eq.emailid WHERE DONORregistration.city=? AND avail_eq.eqcategory=?", [req.query.txtcity, req.query.txtcat], function (err, result) {

        if (err == null) {
            resp.send(result)
        }


        else {
            resp.send(err.message);
        }

    })
})

app.get("/show_details", function (req, resp) {
    mysqlCon.query("select * from DONORregistration where emailid=?", [req.query.donorDetails], function (err, table) {
        if (err == null) {
                 resp.send(table);
             }
        else
            resp.send(err.message);
    })
})