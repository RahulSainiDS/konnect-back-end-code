import { CONSTANTS, Codes } from "./SiteConfig";
import request = require("request");
const moment = require("moment");
const _ = require("lodash");
import { v4 as uuidv4 } from 'uuid';


const AWS = require("aws-sdk");
AWS.config.update({
  accessKeyId: process.env["AWSAccessKey"],
  secretAccessKey: process.env["SecretAccessKey"],
  region: "ap-southeast-2",
});



/** check the string valid or not */
export const isValidString = (str: string) => {
  if(str  && str!='null' && str!='NULL' && str!=null && str.trim()!='')
      return true;
  else 
      return false
}



// to.js
export function to(promise) {
  return promise.then(data => {
    return [null, data];
  })
    .catch(err => [err]);
}

export function invokeDataLayer(options: any, rp: any): Promise<any> {
  return rp(options);
}

export function replaceEmailTemplateData(template, data) {
  const pattern = /\{(.*?)\}/g; // {property}
  //console.log("template",template);
  return template.replace(pattern, (match, token) => data[token]);
}

export function setHoursToNA(businessInfo: any) {

}



/* SMTP Host: email-smtp.ap-southeast-2.amazonaws.com
SMTP Port: 25, 587

SMTP User: AKIA2CRW3354KSHVQFPF
SMTP Pass: BCnqpFrGpxl74QDCCxV8OsmYCKsx90Qlg+YVVRUf7klq */

export async function EmailSend(param: any): Promise<any> {
  var aws = require('aws-sdk');
  var ses = new aws.SES();
  var nodemailer = require('nodemailer');
  var smtpTransport = require('nodemailer-smtp-transport');

  /* var transport = nodemailer.createTransport("SMTP", { // Yes. SMTP!
    host: "email-smtp.eu-west-1.amazonaws.com", // Amazon email SMTP hostname
    secureConnection: true, // use SSL
    port: 465, // port for secure SMTP
    auth: {
        user: "Your Amazon SMTP User", // Use from Amazon Credentials
        pass: "Your Amazon SMTP Pass" // Use from Amazon Credentials
    }
}); */

  var transporter = nodemailer.createTransport(({
    host: process.env.email_host,
    port: process.env.port,
    auth: {
      user: process.env.email_user,
      pass: process.env.email_pass
    }
  }));

  return new Promise((acc, rej) => {

    let data = param;
    let err: Error;

    let result: any;





    var mailOptions = {
      from: process.env.email_from,
      to: data.to,
      subject: data.subject,
      html: data.html
    };

    console.log("mail options", mailOptions)
    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error);
        return rej(error);
      } else {
        console.log(info);
        return acc(1);
      }
    });
  }).catch((err) => {
    console.log("Error in sending mail",err)
    return Promise.reject(err);
  });


}

export function getFileName(filename) {
  let key = filename;
  let ext = key.split(".")[1];
  let name = key.split(".")[0];
  return name + '_' + Date.now() + '.' + ext;
}


export function validateSchema(data: any, schema: any): Promise<any> {
  var jsv = require('json-validator');
  return new Promise((acc, rej) => {
    jsv.validate(data, schema, function (err, messages) {
      console.log(messages);
      if (err) {
        return rej(err);
      } else {
        if (Object.keys(messages).length == 0)
          return acc(true);
        else {
          let error = "Client Error";
          for (let i in messages) {
            error = messages[i][0];
            break;
          }
          let err = new Error(error.toString());
          err[CONSTANTS.STATUS_CODE] = Codes.BAD_REQUEST;
          throw err;
        }
      }

    });
  });

}



export function checkNested(obj: any, params: string) {
  let args = params.split(".");
  for (var i = 0; i < args.length; i++) {
    if (!obj || !obj.hasOwnProperty(args[i])) {
      return false;
    }
    obj = obj[args[i]];
  }
  return true;
}
export function parseQueryResponse(res: any): any {
  let result = [];
  try {
    result = JSON.parse(JSON.stringify(res));
  } catch (e) {
    result = [];
  }
  return result;
}




export function isValueExist(param): boolean {

  if (param) {

    if (param != undefined && param != null) {
      if (typeof param == "string") {
        if (param.length > 0) {
          return true;
        }
        else {
          return false;
        }
      }
      else if (param instanceof Array) {
        if (param.length > 0) {
          return true;
        }
        else {
          return false;
        }
      }
      else {
        return true;
      }
    }
    return false;
  }
  return false;
}






export function groupBy(array, f): any {
  var groups = {};
  array.forEach(function (o) {
    var group = JSON.stringify(f(o));
    groups[group] = groups[group] || [];
    groups[group].push(o);
  });
  return Object.keys(groups).map(function (group) {
    return groups[group];
  })
}



export function invokeLambda(params: any) {
  let AWS = require('aws-sdk');
  AWS.config.region = process.env['region'];
  let lambda = new AWS.Lambda();
  lambda.invoke(params, function (err, data) {
    if (err) {
      console.log('in error...', err)
      console.log(err);
    } else {
      console.log('in success...');
      console.log(data.Payload);
    }
  });
}

export function backgroundNotificationSaving(user_id) {
  let payload: any = { user_id };
  var lparams = {
    FunctionName: process.env['NOTIFICATION_SERVICE_NAME'] + 'saveNotficationUsers',
    InvocationType: 'Event',
    LogType: 'Tail',
    Payload: `{"body" : ${JSON.stringify(payload)}}`
  };
  console.log(`params invoke===== ${JSON.stringify(payload)}`);
  console.log("Waiting");

  invokeLambda(lparams);
}






export function generate(idLen) {
  var ALPHABET = '123456789ABCDEFGHKMNPRSTVWXYZ';
  var rtn = '';
  for (var i = 0; i < idLen; i++) {
    rtn += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
  }
  return rtn;
}

export function generateUniqueId(previous, idLen) {
  //var previous = []

  var UNIQUE_RETRIES = 9999;
  previous = previous || [];
  var retries = 0;
  var id;

  // Try to generate a unique ID,
  // i.e. one that isn't in the previous.
  while (!id && retries < UNIQUE_RETRIES) {
    id = generate(idLen);
    if (previous.indexOf(id) !== -1) {
      id = null;
      retries++;
    }
  }
  return id;
}

export function encrypt(uid, secret) {
  const crypto = require('crypto-js');
  return crypto.AES.encrypt(uid, secret,
    {
      keySize: 128 / 8,
      iv: secret,
      mode: crypto.mode.CBC,
      padding: crypto.pad.Pkcs7
    }).toString();
}

export function decrypt(data, secret) {
  const crypto = require('crypto-js');
  return (crypto.AES.decrypt(data, secret,
    {
      keySize: 128 / 8,
      iv: secret,
      mode: crypto.mode.CBC,
      padding: crypto.pad.Pkcs7
    })).toString(crypto.enc.Utf8);
}





export function getUTCDate(date: any, tz: any) {

  let utcdate = moment.utc(date);

 // console.log(utcdate);

  if (tz) {
    tz = tz.indexOf("+") > -1 ? tz.replace("+", "-") : tz.replace("-", '+');
    console.log("utcdate.utcOffset(tz)",utcdate.utcOffset(tz));
    utcdate.utcOffset(tz);
  }

  return utcdate.format(CONSTANTS.MYSQL_DATE_TIME_FORMAT);
}

export function getUTCTime(time: any, tz: any) {

  let utcdate = moment.utc("1970-01-01 " + time);

  if (tz) {
    tz = tz.indexOf("+") > -1 ? tz.replace("+", "-") : tz.replace("-", '+');
    utcdate.utcOffset(tz);
  }

  return utcdate.format(CONSTANTS.MYSQL_TIME_FORMAT);
}

export function getUserLocalDateTime(tz: any) {

  let utcdate = moment.utc();

  if (tz) {

    utcdate.utcOffset(tz);
    let sign = tz.indexOf("+") > -1 ? '-' : '+';
    let factors = tz.substring(1).split(":");
    let hours = sign + factors[0];
    let minutes = sign + factors[1];

    // console.log("utcdate", hours);
    // console.log("zone", minutes);
    utcdate.add(Number(hours), 'hours')
      .add(Number(minutes), 'minutes')
  }
  // console.log("date",utcdate);
  return utcdate.format(CONSTANTS.MYSQL_DATE_TIME_FORMAT);
}

/* Get austraila/sydney date */
export function getAuDate() {
  let ausTime = new Date().toLocaleString("en-US", {timeZone: "Australia/Sydney"});
  //console.log('Australia time: '+ (new Date(ausTime)).toISOString())
  let audate = (new Date(ausTime)).toISOString();
  return audate;
}

export function renderResponse(err, res, callback) {
  console.log("helper ts render");
  let response:{message?:any,
    code?: any,
    data?: any} = {};
  if (err) {
    console.log("err renderResponse",err);
    response = {
      message: err.message,
      code: err.code || 500,
      data: null
    };
  } else {

    response = {
      message: res.message,
      code: res.code || 200,
      data: res.data || null 
    };
  }
  return callback(null, {
    statusCode: response.code || 500,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": false
    },
    body: JSON.stringify(response)
  })
}

export function renderResponseForImport(err, res, callback) {
  console.log("helper ts render");
  let response:{message?:any,
    code?: any,
    data?: any} = {};
  if (err) {
    console.log("err renderResponse",err);
    response = {
      message: err.message,
      code: err.code || 500,
      data: null
    };
  } else {

    response = {
      message: res.message,
      code: res.code || 200,
      data: res.data || null 
    };
  }
  return callback(null, {
    statusCode: response.code || 500,
    headers: {
      // "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": false
    },
    body: JSON.stringify(response)
  })
}
 





export function parseBody(event: any) {

  let data: any = {};
  if (event.body !== null && event.body !== undefined) {
    let body: any;
    try {
      body = JSON.parse(event.body)
     
    } catch (e) {
      body = event.body
      console.log(e)
    }
    // if (body.data)
    //   data = body.data;
    data = body;
  }
  if (data) {
    try {
      data._user_date_time = getUserLocalDateTime(event.headers.tz);
      data._tz = event.headers.tz || '+00:00';

    } catch (e) {

    }

  }
  return data;

}

export function getToken(event: any): any {
  let token = null;
  try {
    token = event.headers.Authorization || null;
  } catch (e) {
    console.log("error in token")
  }
  return token;
}




/*  */


      export function setUserLocalDateTime(date:any,tz: any) {

        let utcdate = moment.utc(date);
        //console.log(utcdate);
        if (tz) {
      
          utcdate.utcOffset(tz);
          let sign = tz.indexOf("+") > -1 ? '-' : '+';
          let factors = tz.substring(1).split(":");
          let hours = sign + factors[0];
          let minutes = sign + factors[1];
      
          console.log("utcdate", hours);
          console.log("zone", minutes);
          utcdate.add(Number(hours), 'hours')
            .add(Number(minutes), 'minutes')
        }
        console.log("date",utcdate);
        return utcdate.format(CONSTANTS.MYSQL_DATE_TIME_FORMAT);
      }  

  
export function getError(actualError: Error, showError: string = "") {
  console.log("#########Error", actualError);
  if (showError.length > 0) {
    if (actualError['IsHandled'] != true) {
      let err: Error = actualError;
      err.message = showError;
      actualError['IsHandled'] = true;
      return err;
    }
  }
  return actualError;
}


   export function isUrl(str:string):boolean {
    try {
      if(new RegExp("([a-zA-Z0-9]+://)?([a-zA-Z0-9_]+:[a-zA-Z0-9_]+@)?([a-zA-Z0-9.-]+\\.[A-Za-z]{2,4})(:[0-9]+)?(/.*)?").test(str)) {
          return true;
      }else{
         return false;
      }

        } catch (e) {
          return false;
        }
  }
  export const getFileAsString = (fileUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        request.get(fileUrl, function (error, response, body) {
            if (!error && response.statusCode == 200) {
                resolve(body)
            } else {
                reject('null');
            }
        });
    });
}

/** get detault response */
export function getDefaultResponse(): any {
  return  {
    message: CONSTANTS.SUCCESS,
    code: Codes.OK,
    data: null,
  };
}

/** get authorizer user */
export function getAuthorizerUser(event:any): any {
  return JSON.parse(event.requestContext.authorizer.user)
}





export function bucketImageDelete(key: string) {




  // let AWS = require('aws-sdk');

  // const sharp = require('sharp');
  
  return new Promise(async (acc, rej) => {
    let bucket = new AWS.S3({
      accessKeyId:  process.env['AWSAccessKey'],
      secretAccessKey:  process.env['SecretAccessKey'],
      region:  process.env['REGION']
    }
    );
console.log("-----hhhhh-----------"+key)

    bucket.deleteObject({
      Bucket:  process.env['MEDIA_BUCKET_NAME'],
      Key: key //  '__UserImages/profile_8_1600610512233.png'  // 'some/subfolders/nameofthefile1.extension'
    },function (err,data){
    if (err) {
      console.log(err);
      return rej(null); // rej(err);
    }

    console.log(data); 
    // let imageData = { Image: data.Location, Key: Key }
    return acc(data); //  acc(imageData);
  


  });
}); 
  









};



export function bucketImageUpload(imageFile :any, userid: any, isfile: boolean = false, tabType: any = "", event_name: any = "") {


  // *************** bucket image upload start ***************************************************
  
  // [MODN]
  // aws_access_key_id = AKIAZBWMM7UZFLAHWZ6C
  // aws_secret_access_key = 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
  
  // [profile MODN]
  // region = ap-southeast-2
  
  let AWS = require('aws-sdk');
  
  // const sharp = require('sharp');
  
  return new Promise(async (acc, rej) => {
    let bucket = new AWS.S3({
      accessKeyId:  process.env['AWSAccessKey'],
      secretAccessKey:  process.env['SecretAccessKey'],
      region:  process.env['REGION']
    }
    );

  let base64Data; 
  if(isfile){
    var fs   = require('fs'),  
    data = fs.readFileSync(imageFile);
    imageFile = data.toString('base64');
    // console.log(imageFile); 
  }
  
  
  // console.log("imageFile **", imageFile) 
  if(imageFile.includes("data:image")){
    base64Data = Buffer.from(imageFile.replace(/^data:image\/\w+;base64,/, ""),'base64');
  
  }else{
    base64Data = Buffer.from(imageFile,'base64');
  }
  
    const timeStamp = new Date().getTime()
  //   let decodedImage = (file);
  // console.log("base64Data ***", base64Data); 
    //const base64Data = file.replace(/^data:image\/\w+;base64,/, "");
  // let Key = "profile_"+userid+"_"; 
  let filename = uuidv4(); 
  // console.log("event_name, moment().format(DD-MM-YYYY),Math.floor(1000 + Math.random() * 9000)", event_name, moment().format("DD-MM-YYYY"),Math.floor(1000 + Math.random() * 9000)); 
  let Key = event_name+"_"+moment().format("DD-MM-YYYY")+"_"+userid+""+Math.floor(1000 + Math.random() * 9000)+"_"+tabType; //  tabType+"_"+userid+"_"+filename+"_"; 
  
  
    let type = "xlsx"; 


  
    var certparams = {
      Bucket: process.env['MEDIA_BUCKET_NAME'],
      Key: "__EventExcelFiles/"+Key+"."+type, // timeStamp
      ACL: 'public-read',
      ContentEncoding: 'base64',
      ContentType: `image/${type}`,
      Body: base64Data
    };
  
    bucket.upload(certparams, function (err, data) {
      console.log("uploaded data ** ", data); 

      if (err) {
        console.log(err);
        return rej(null); // rej(err);
      }

      return acc(data); //  acc(imageData);
    
    });
  })
  
  // .catch((err) => {  return false;  // return Promise.reject(err) });
  // }); 
  
  

  };
  
  
  


  export const formatTaskFilterData = (filterData: any): Promise<any> => {
    return new Promise((resolve, reject) => {

      let grouped; 
      let tab1_ids: any  = ""; 
      let tab2_ids: any  = ""; 
      let tab3_ids: any  = ""; 
      let tab4_ids: any  = ""; 
      let tab5_ids: any  = ""; 
      if(filterData && filterData.length > 0){
        grouped = _.groupBy(filterData, obj => obj.tabType);
        // console.log("grouped ** ", grouped); 
        for (const key in grouped) {
          // console.log("property ** ", key); 
          // console.log("grouped property", grouped[key]); 
          if(grouped[key] && grouped[key].length > 0){
            for (const val of grouped[key]) {
              // console.log(val);
              switch (key) {
                case '1': tab1_ids = val.id ;   break; // for client tab only one id will be there 
                case '2': tab2_ids = val.id ;   break; // for event manager tab only one id will be there
                case '3': tab3_ids = tab3_ids+val.id+"," ;   break;
                case '4': tab4_ids = tab4_ids+val.id+"," ;   break;
                case '5': tab5_ids = tab5_ids+val.id+"," ;   break;
              }
            }
          }
        }
      }
      tab1_ids =  tab1_ids ? tab1_ids : null; 
      tab2_ids =  tab2_ids ? tab2_ids : null; 
      tab3_ids =  tab3_ids ? tab3_ids : null; 
      tab4_ids =  tab4_ids ? tab4_ids : null;  
      tab5_ids =  tab5_ids ? tab5_ids : null; 
      return resolve([ tab1_ids,  tab2_ids,  tab3_ids,  tab4_ids,  tab5_ids]); 
    });
}



export function sendEmailFromInvoke(data: any) {
  let payload: any = data; // { emailId };
  var lparams = {
    FunctionName: process.env['KONNECT_SERVICE_NAME'] + 'sendEmailFromInvokeFunV1',
    InvocationType: 'Event',
    LogType: 'Tail',
    Payload: `{"body" : ${JSON.stringify(payload)}}`
  };
  console.log(`params invoke===== ${JSON.stringify(payload)}`);
  console.log("Waiting");
  invokeLambda(lparams);
}

