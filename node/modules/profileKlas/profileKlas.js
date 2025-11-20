import app from '../app.js';
import dbProfileKlas from './dbProfileKlas.js';

const routerProfileKlas = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /profile-klas/list');
		app.pageBegin(res).then(() => {
			dbProfileKlas.getAll().then(profileKlas => {
				res.write('<h2>Lista profili klas:</h2>\n');
				if (profileKlas.length) {
					profileKlas.forEach(profil => {
						res.write(`<p><a href="/profile-klas/details/${profil.id}">${profil.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak profili klas</p>\n');
				}
				res.write('<a class="btn" href="/profile-klas/add">Dodaj profil klasy</a><br />\n');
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
		console.log('\nGET /profile-klas/details/:id');
		app.pageBegin(res).then(() => {
			dbProfileKlas.getById(req.params.id).then(profil => {
				profil = profil[0];
				res.write(`<h2>Szczegóły profilu klasy: ${profil.nazwa}</h2>
					<p><span>id:</span><span>${profil.id}</span></p>
					<p><span>nazwa:</span><span>${profil.nazwa}</span></p>
					<p>
						${app.btnUsun(`/profile-klas/delete/${profil.id}`)}
						<a class="btn" href="/profile-klas/update/${profil.id}">Edytuj</a>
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
		console.log('\nGET /profile-klas/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj profil klasy</h2>
			<form method="post" action="/profile-klas/add">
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
		console.log('\nPOST /profile-klas/add');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbProfileKlas.add(dane)
			.then(result => {
				app.addSuccess(res, 'Profil klasy został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/profile-klas/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /profile-klas/update/:id');
		app.pageBegin(res).then(() => {
			dbProfileKlas.getById(req.params.id).then(profil => {
				profil = profil[0];
				res.write(`<h2>Edytuj profil klasy</h2>
				<form method="post" action="/profile-klas/update">
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" value="${profil.nazwa}" /><br/>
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
		console.log('\nPOST /profile-klas/update');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbProfileKlas.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Profil klasy został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/profile-klas/details/' + req.body.id);
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /profile-klas/delete/:id');
		dbProfileKlas.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Profil klasy został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/profile-klas/list');
			});
	});

app.app.use('/profile-klas', routerProfileKlas);

/* CREATE TABLE profile_klas (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(30) UNIQUE NOT NULL
); */
