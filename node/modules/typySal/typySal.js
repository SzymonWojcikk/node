import app from '../app.js';
import dbTypySal from './dbTypySal.js';

const routerTypySal = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /typy-sal/list');
		app.pageBegin(res).then(() => {
			dbTypySal.getAll().then(typySal => {
				res.write('<h2>Lista typów sal:</h2>\n');
				if (typySal.length) {
					typySal.forEach(typ => {
						res.write(`<p><a href="/typy-sal/details/${typ.id}">${typ.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak typów sal</p>\n');
				}
				res.write('<a class="btn" href="/typy-sal/add">Dodaj typ sali</a><br />\n');
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.get('/details/:id', (req, res) => {
		console.log('\nGET /typy-sal/details/:id');
		app.pageBegin(res).then(() => {
			dbTypySal.getById(req.params.id).then(typ => {
				typ = typ[0];
				res.write(`<h2>Szczegóły typu sali: ${typ.nazwa}</h2>
					<p><span>id:</span><span>${typ.id}</span></p>
					<p><span>nazwa:</span><span>${typ.nazwa}</span></p>
					<p>
						${app.btnUsun(`/typy-sal/delete/${typ.id}`)}
						<a class="btn" href="/typy-sal/update/${typ.id}">Edytuj</a>
					</p>\n`);
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.get('/add', (req, res) => {
		console.log('\nGET /typy-sal/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj typ sali</h2>
			<form method="post" action="/typy-sal/add">
				<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" /><br/>
				${app.btnAnuluj} ${app.btnDodaj}<br/>
			</form>\n`);
			app.pageEnd(res);
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/add', (req, res) => {
		console.log('\nPOST /typy-sal/add');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbTypySal.add(dane)
			.then(result => {
				app.addSuccess(res, 'Typ sali został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-sal/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /typy-sal/update/:id');
		app.pageBegin(res).then(() => {
			dbTypySal.getById(req.params.id).then(typ => {
				typ = typ[0];
				res.write(`<h2>Edytuj typ sali</h2>
				<form method="post" action="/typy-sal/update">
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" value="${typ.nazwa}" /><br/>
					${app.btnAnuluj} ${app.btnZapisz}<br/>
				</form>\n`);
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('\nPOST /typy-sal/update');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbTypySal.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Typ sali został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-sal/details/' + req.body.id);
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /typy-sal/delete/:id');
		dbTypySal.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Typ sali został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-sal/list');
			});
	});

app.app.use('/typy-sal', routerTypySal);

/* CREATE TABLE typy_sal (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(30) UNIQUE NOT NULL
); */
