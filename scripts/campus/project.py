import xlsxwriter,json,random
from datetime import date,timedelta
rng=random.Random(240)
w=xlsxwriter.Workbook('norte.xlsx')
head=w.add_format({'bg_color':'#5335bb','font_color':'white','bold':True})
def sheet(n,cols):
 s=w.add_worksheet(n);s.set_column(0,len(cols)-1,21);s.write_row(0,0,cols,head);s.set_row(0,27);s.freeze_panes(1,1);return s
v=sheet('Ventas',['Operación','Fecha','Cliente','Unidades','Precio USD','Costo unitario','Venta USD','Costo USD'])
c=sheet('Banco',['Operación','Fecha de cobro','Cobro USD'])
p=sheet('Plan',['Mes','Unidades objetivo','Fijo USD','Saldo inicial USD'])
summary=sheet('Tu informe',['Medida','Valor','Fuente o fórmula'])
dates=[]
total=cost=collected=0
for m in range(24):
 year=2024+m//12;month=m%12+1
 p.write_row(m+1,0,[f'{year}-{month:02}',1200+m*13,9500+m*100,8000 if m==0 else ''])
 for k in range(100):
  ix=100*m+k+1;when=date(year,month,1+k%27);client='C%02d'%(k%30)
  qty=rng.randint(4,21)+m//8;price=50 if m<12 else 54;unit=30 if m<12 else 36
  revenue=qty*price;ref='N%05d'%ix
  v.write_row(ix,0,[ref,when.isoformat(),client,qty,price,unit,revenue,qty*unit])
  due=when+timedelta(days=rng.choice([0,15,30,60]));dates.append([ref,due.isoformat(),revenue])
  if year==2025:total+=revenue;cost+=qty*unit
  if due.year==2025:collected+=revenue
for j,row in enumerate(sorted(dates,key=lambda x:x[1])):c.write_row(j+1,0,row)
for s in [v,c,p]:s.autofilter(0,0,s.dim_rowmax,s.dim_colmax)
summary.set_column(0,0,48);summary.set_column(2,2,80)
for j,t in enumerate(['Ventas 2025','Costo de ventas 2025','Margen bruto % 2025','Cobros bancarios 2025','Diferencia de unidades 2025 contra plan','Caja antes de la demora','Caja tras la demora','Financiación mínima','Decisión y responsable']):summary.write(j+1,0,t)
w.close()
print(total,cost,collected)
