const test=require('node:test');const assert=require('node:assert/strict');const {money,integer,uuid}=require('../dist/common/validar');const {fortaleza,validarClave}=require('../dist/auth/clave');
test('Dinero en centavos',()=>{assert.equal(money(89.95),8995);assert.throws(()=>money(0.123));assert.throws(()=>money(-1));});
test('Cantidad entera',()=>{assert.equal(integer(2,'cantidad',1),2);assert.throws(()=>integer(1.5,'cantidad'));assert.throws(()=>integer(-1,'cantidad'));});
test('Identificadores',()=>{assert.throws(()=>uuid('abc'));assert.equal(uuid('12345678-1234-1234-1234-123456789abc'),'12345678-1234-1234-1234-123456789abc');});
test('Fortaleza',()=>{assert.equal(fortaleza('123'),'Débil');assert.equal(fortaleza('Abcdef12'),'Intermedio');assert.equal(fortaleza('RinconAdmin2026!'),'Fuerte');assert.throws(()=>validarClave('123'));});
