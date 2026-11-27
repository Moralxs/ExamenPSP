const express = require(express)
const fs = require(fs)
const pc = require(picocolors)

const app = express()
const port = 4567

const juegos = require("./BBDD/juegos.json")
const compras = require("./BBDD/compras.json")
const { json } = require("express")


app.express(json())

app.use((req,res,next) => {
    res.on('finish', ()=>{
        const status = res.statusCode()
        const statusColors = status < 400 ? pc.green(status) : pc.red(status)
        const metodo = pc.bold(pc.cyan(req.method))
        const url = pc.white(req.url)

        console.log(`[${metodo}] ${url} -> Estado ${statusColors}`)

        next()
    });
});

app.get('/api/juegos', (req,res) =>{
    res.status(200).json(juegos)
})

app.get('/api/compras', (req, res)=>{
    res.json(compras)
})

app.get('/api/juegos/:id', (req, res)=>{
    const id = Number(req.params.id)
    const juego = juegos.find(c => c.id === id)

    if(!juego){
        res.status(404)
    }
    res.json(juego)
})

app.get('/api/compras/:titulo', (req, res)=>{
    const titulo = req.params.titulo
    const match = juegos.find(c => c.titulo === titulo)
    const compra = compras.find(c => c.id === match.id)
    

    if(!compra){
        res.status(404)
    }
    res.json(compra)
})


app.post('/api/juegos', (req, res)=>{
    const nuevoJuego = {
        id: juegos.length + 1,
        titulo: req.body.titulo, 
        desarrollador: req.body.desarrollador,
        anio: req.body.anio,
        genero: req.body.genero,
        precio: req.body.precio,
        retirado: false,
        copiasVendidas: 0
    }

    juegos.push(nuevoJuego)

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos, null, 2))

    res.status(201).json(nuevoJuego)
})

app.post('/api/compras', (req,res) => {
    const nuevaCompra = {
        codigo: 'C' +String(compras.length()+1).padStart(2,0),
        juegoId: req.body.juegoId,
        usuario: req.body.usuario,
        fecha:req.body.fecha,
        estado: "Activa",
    }
    juegos[req.body.juegoId] ={
        copiasVendidas: juegos[juegoId].copiasVendidas +1 || juegos[juegoId].copiasVendidas
    }
    const id = req.body.juegoId
    const match = juegos.find(c => c.id === id)
    const usuario = req.body.usuario;
    const match2 = compras.find(c => c.usuario === usuario)

    if(!match){
        res.status(404).json({error:"El juego no existe"})
    }
    if(match.retirado === true){
        res.estatus(409).json({error:"El juego esta retirado"})
    }
    

    if(match2.estado === "Activa"){
        res.status(409).json({error:"El usuario ya"})
    }

    compras.push(nuevaCompra)


    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null,2))
    fs.writeFileSync("./BBDD/compras.json", JSON.stringify(compras,null,2))

    res.status(201)



});

app.put('/api/juegos/:id', (req,res)=>{
    const id = Number(req.params.id)
    const index = juegos.findIndex(c => c.id === id)

    if(index === -1){
        res.status(404)
    }

    juegos[index] = {
        titulo: req.body.titulo || juegos[index].titulo,
        desarrollador: req.body.desarrollador || juegos[index].desarrollador,
        anio: req.body.anio || juegos[index].anio,
        genero: req.body.genero || juegos[index].genero,
        precio: req.body.precio || juegos[index].precio
    }

    fs.writeFileSync("./BBDD/juegos.json",JSON.stringify(juegos, null,2))

});


app.put('/api/compras/:codigo/reembolsar', (req,res)=>{
    const id = Number(req.params.codigo)
    const index = compras.findIndex(c => c.codigo === id)
    const juego = compras[index].juegoId

    if(index === -1){
        res.status(404)
    }
    if(compras[index].estado === "Reembolsada"){
        res.status(409)
    }

    compras[index] = {
        estado: "Reembolsada" || compras[index].estado
    }
    juegos[juego] = {
        copiasVendidas: juegos[juego].copiasVendidas - 1 || juegos[juego].copiasVendidas
    }
    fs.writeFileSync("./BBDD/compras.json", JSON.stringify(compras,null,2))
    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null,2))
    
    res.status(200).json(compras[index])

})

app.delete('/api/juegos/:id', (req,res)=>{
    const id = Number(req.params.id)
    const index = juegos.findIndex(c => c.id === id)
    const match = compras.find(c => c.juegoId === id)
    if(index === -1){
        res.status(404)
    }
    if(match.estado === "Activa"){
        res.status(409)
    }
    juegos.splice(index, 1)
    
    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null,2))
})

app.delete('/api/juegos/titulo/:titulo', (req,res)=>{
    const titulo = req.params.titulo
    const index = juegos.findIndex(c => c.titulo === titulo)
    const match = compras.find(c => c.juegoId === index)
    if(index === -1){
        res.status(404)
    }
    if(match.estado === "Activa"){
        res.status(409)
    }
    juegos.splice(index, 1)

    fs.writeFileSync("./BBDD/juegos.json", JSON.stringify(juegos,null,2))

})



app.use((res) =>{
    res.status(404).send("<H1> Error 404 </H1>")

})

app.listen(port, ()=> {
    json({mensaje:"Escuchasndo en el puerto ${port}"})
})