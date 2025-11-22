import { Client } from "@elastic/elasticsearch";

const client = new Client({
    node: "https://my-elasticsearch-project-cbcc81.es.asia-south1.gcp.elastic.cloud:443",
    auth:{
        username: "elastic",
        password: "password"
    },
    tls:{
        rejectUnauthorized: false,
    },
});

export default client;