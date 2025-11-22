import client from "./config/elastic.js";

const testElastic = async () => {
    try{

        const res = await client.info();
        console.log("Connected to elastic cloud: ", res.name);

    }catch(err){
        console.log("Connection error: ", err);
    }
}

testElastic();
