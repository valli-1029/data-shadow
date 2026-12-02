
import {detectPIIInText} from "./text_detector.js";

const message="Contact Rahul at rahul@gmail.com or 9876543210";

const result=detectPIIInText(message);

console.log(result);
