import {expect,test} from "bun:test";
import {parseCvText} from "../src/lib/cv-parse";
test("does not infer a name from an employer or language level from a mention",()=>{
 const {fields}=parseCvText("Analista de finanzas\nEjemplo SA\nEne 2020 - Dic 2021\nEspañol");
 expect(fields.company).toBe("Ejemplo SA");
 expect(fields.firstName).toBeUndefined();
 expect(fields.level).toBeUndefined();
 expect(fields.phone).toBeUndefined();
 expect(fields.start).toBe("2020-01");
 expect(fields.end).toBe("2021-12");
});
test("separates job dates from contact information",()=>{
 const {fields}=parseCvText("Ana Perez\nSales Manager | Demo Company\n2019 - 2022\n+54 11 5555 5555\nEnglish Intermediate");
 expect(fields.firstName).toBe("Ana");
 expect(fields.phone).toBe("+54 11 5555 5555");
 expect(fields.company).toBe("Demo Company");
 expect(fields.level).toBe("Intermedio");
 expect(parseCvText("2019 - 2022").fields.phone).toBeUndefined();
});
