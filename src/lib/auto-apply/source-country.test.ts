import {test,expect} from "bun:test";
import {locationMatchesTarget} from "./candidate-matching";
test("board country default cannot override advertised country",()=>{
 expect(locationMatchesTarget("Egypt","ar","Argentina")).toBe(false);
 expect(locationMatchesTarget("Brazil","ar","Argentina")).toBe(false);
 expect(locationMatchesTarget("Brazil","ar","Brasil")).toBe(true);
 expect(locationMatchesTarget("Buenos Aires","ar","Argentina")).toBe(true);
 expect(locationMatchesTarget("Remote","ar","Argentina")).toBe(true);
});
