'use strict';
'require view';
'require ui';
'require form';
'require fs';
'require uci';
'require rpc';

const callServiceList = rpc.declare({
	object: 'service',
	method: 'list',
	params: ['name'],
	expect: { '': {} }
});

const LOG_LEVELS = [
	[ '8', 'Debug' ],
	[ '7', 'Info' ],
	[ '6', 'Notice' ],
	[ '5', 'Warning' ],
	[ '4', 'Error' ],
	[ '3', 'Critical' ],
	[ '2', 'Alert' ],
	[ '1', 'Emergency' ]
];

const PROTOCOLS = [ 'tcp', 'quic', 'websocket', 'wss' ];
const WIRE_PROTOCOLS = [ 'v1', 'v2' ];
const AUTH_METHODS = [ 'token', 'oidc' ];
const TCP_PLUGINS = [
	'', 'http_proxy', 'socks5', 'unix_domain_socket', 'static_file',
	'https2http', 'https2https', 'http2https', 'http2http', 'tls2raw'
];
const HTTP_PLUGINS = [ '', 'http2https', 'http2http' ];
const HTTPS_PLUGINS = [ '', 'https2http', 'https2https' ];
const PLUGIN_NO_LOCAL_BACKEND = [ 'http_proxy', 'static_file', 'socks5', 'unix_domain_socket' ];

function getServiceStatus() {
	return L.resolveDefault(callServiceList('xfrpc'), {}).then(function (res) {
		const instances = res.xfrpc && res.xfrpc.instances;

		if (!instances)
			return false;

		for (const name in instances)
			if (instances[name] && instances[name].running)
				return true;

		return false;
	});
}

function renderStatus(isRunning) {
	return String.format('<em><span style="color:%s"><strong>%s %s</strong></span></em>',
		isRunning ? 'green' : 'red', _('x-frp Client'),
		isRunning ? _('RUNNING') : _('NOT RUNNING'));
}

function reportActionError(err) {
	const message = (err && (err.message || err.toString())) || 'unknown error';

	ui.addNotification(null, E('p', {}, message), 'error');
}

function validateRequired(section_id, value) {
	return (value != null && String(value).trim() !== '') || _('This field is required.');
}

let validating_domains = false;

function validateDomains(section_id, value) {
	const other = (this.option === 'custom_domains') ? 'subdomain' : 'custom_domains';
	const other_opt = this.section.children.find(function (opt) {
		return opt.option === other;
	});
	const other_elem = other_opt ? other_opt.getUIElement(section_id) : null;
	const other_val = other_elem ? String(other_elem.getValue() || '').trim() : '';
	const this_val = (value != null) ? String(value).trim() : '';
	let result = true;

	if (this_val && other_val)
		result = _('Custom domains and subdomain cannot be set at the same time.');
	else if (!this_val && !other_val)
		result = _('Either custom domains or subdomain must be set.');

	// Revalidate the sibling field as well, otherwise an outdated error on
	// it would keep the modal from saving.
	if (!validating_domains && other_elem instanceof ui.AbstractElement) {
		validating_domains = true;

		try {
			other_elem.triggerValidation();
		}
		finally {
			validating_domains = false;
		}
	}

	return result;
}

function validateLocalEndpoint(section_id, value) {
	const pluginOpt = this.section.getOption('plugin');
	const plugin = pluginOpt ? pluginOpt.formvalue(section_id) : '';

	if (PLUGIN_NO_LOCAL_BACKEND.indexOf(plugin) !== -1)
		return true;

	return validateRequired(section_id, value);
}

function pluginFields(plugins) {
	return [
		{ name: 'plugin', title: 'Plugin', list: plugins },
		{ name: 'plugin_http_user', title: 'HTTP user',
			depends: [ [ 'plugin', 'http_proxy' ], [ 'plugin', 'static_file' ] ] },
		{ name: 'plugin_http_passwd', title: 'HTTP password', password: true,
			depends: [ [ 'plugin', 'http_proxy' ], [ 'plugin', 'static_file' ] ] },
		{ name: 'plugin_user', title: 'SOCKS5 user',
			depends: [ [ 'plugin', 'socks5' ] ] },
		{ name: 'plugin_passwd', title: 'SOCKS5 password', password: true,
			depends: [ [ 'plugin', 'socks5' ] ] },
		{ name: 'plugin_unix_path', title: 'Unix domain socket path',
			placeholder: '/var/run/docker.sock', datatype: 'file', required: true,
			depends: [ [ 'plugin', 'unix_domain_socket' ] ] },
		{ name: 'plugin_local_path', title: 'Static file local path',
			placeholder: '/www', datatype: 'directory', required: true,
			depends: [ [ 'plugin', 'static_file' ] ] },
		{ name: 'plugin_strip_prefix', title: 'Static file strip prefix',
			placeholder: 'static',
			depends: [ [ 'plugin', 'static_file' ] ] },
		{ name: 'plugin_crt_path', title: 'Plugin certificate file',
			datatype: 'file', required: true,
			depends: [
				[ 'plugin', 'https2http' ],
				[ 'plugin', 'https2https' ],
				[ 'plugin', 'tls2raw' ]
			] },
		{ name: 'plugin_key_path', title: 'Plugin key file',
			datatype: 'file', required: true,
			depends: [
				[ 'plugin', 'https2http' ],
				[ 'plugin', 'https2https' ],
				[ 'plugin', 'tls2raw' ]
			] },
		{ name: 'plugin_host_header_rewrite', title: 'Plugin Host header rewrite',
			depends: [
				[ 'plugin', 'https2http' ],
				[ 'plugin', 'https2https' ],
				[ 'plugin', 'http2https' ]
			] },
		{ name: 'plugin_request_headers', title: 'Plugin request headers',
			dynamiclist: true, placeholder: 'x-from-where=frp',
			depends: [
				[ 'plugin', 'https2http' ],
				[ 'plugin', 'https2https' ],
				[ 'plugin', 'http2https' ],
				[ 'plugin', 'http2http' ]
			] }
	];
}

function addGrid(m, type, title, addtitle, fields) {
	const s = m.section(form.GridSection, type, title);

	s.addremove = true;
	s.sortable = false;
	s.nodescriptions = true;
	s.addbtntitle = addtitle;

	const flag = s.option(form.Flag, 'enabled', _('Enabled'));
	flag.default = '1';
	flag.rmempty = false;

	for (let i = 0; i < fields.length; i++) {
		const field = fields[i];
		let opt;

		if (field.flag) {
			opt = s.option(form.Flag, field.name, _(field.title));
			opt.default = '0';
		}
		else if (field.list) {
			opt = s.option(form.ListValue, field.name, _(field.title));
			opt.default = field.default || '';

			for (let j = 0; j < field.list.length; j++) {
				const value = field.list[j];
				opt.value(value, (value === '') ? _('None') : value);
			}
		}
		else if (field.dynamiclist) {
			opt = s.option(form.DynamicList, field.name, _(field.title));

			if (field.placeholder)
				opt.placeholder = field.placeholder;

			if (field.validate)
				opt.validate = field.validate;
			else if (field.required)
				opt.validate = validateRequired;
		}
		else {
			opt = s.option(form.Value, field.name, _(field.title));

			if (field.datatype)
				opt.datatype = field.datatype;

			if (field.password)
				opt.password = true;

			if (field.placeholder)
				opt.placeholder = field.placeholder;

			if (field.validate)
				opt.validate = field.validate;
			else if (field.required)
				opt.validate = validateRequired;
		}

		if (field.depends) {
			if (Array.isArray(field.depends[0])) {
				for (let j = 0; j < field.depends.length; j++)
					opt.depends(field.depends[j][0], field.depends[j][1]);
			}
			else {
				opt.depends(field.depends[0], field.depends[1]);
			}
		}
	}

	return s;
}

return view.extend({
	handleServiceAction(ev, action) {
		const want_enabled = (action === 'stop') ? '0' : '1';

		return uci.load('xfrpc').then(function () {
			if (uci.get('xfrpc', 'common', 'enabled') === want_enabled)
				return null;

			uci.set('xfrpc', 'common', 'enabled', want_enabled);

			return uci.save().then(function () {
				return uci.apply();
			}).then(function () {
				const box = document.getElementById('cbid.xfrpc.common.enabled');

				if (box)
					box.checked = (want_enabled === '1');
			});
		}).then(function () {
			return fs.exec('/etc/init.d/xfrpc', [ action ]);
		}).then(function () {
			return new Promise(function (resolve) {
				window.setTimeout(resolve, 1200);
			});
		}).then(function () {
			return L.resolveDefault(getServiceStatus()).then(function (res) {
				const el = document.getElementById('service_status');

				if (el)
					el.innerHTML = renderStatus(res);
			});
		}).catch(reportActionError);
	},

	handleSaveApply(ev, mode) {
		const restart = function () {
			document.removeEventListener('uci-applied', restart);
			fs.exec('/etc/init.d/xfrpc', [ 'restart' ]).catch(reportActionError);
		};

		return this.handleSave(ev).then(function () {
			document.addEventListener('uci-applied', restart);
			return ui.changes.apply(mode == '0');
		});
	},

	render() {
		let m, s, o;
		const self = this;

		m = new form.Map('xfrpc', _('xfrpc'), _('xfrpc is a c language frp client for frps.'));

		s = m.section(form.NamedSection, '_status');
		s.anonymous = true;
		s.render = function () {
			L.Poll.add(function () {
				return L.resolveDefault(getServiceStatus()).then(function (res) {
					const el = document.getElementById('service_status');

					if (el)
						el.innerHTML = renderStatus(res);
				});
			});

			return E('div', { class: 'cbi-section' }, [
				E('p', { id: 'service_status' }, _('Collecting data ...')),
				E('div', { style: 'display:flex;gap:.5em;flex-wrap:wrap;margin-top:.75em' }, [
					E('button', {
						class: 'cbi-button cbi-button-apply',
						click: ui.createHandlerFn(self, 'handleServiceAction', 'start')
					}, [ _('Start') ]),
					E('button', {
						class: 'cbi-button cbi-button-reset',
						click: ui.createHandlerFn(self, 'handleServiceAction', 'stop')
					}, [ _('Stop') ]),
					E('button', {
						class: 'cbi-button',
						click: ui.createHandlerFn(self, 'handleServiceAction', 'restart')
					}, [ _('Restart') ])
				])
			]);
		};

		s = m.section(form.NamedSection, 'common', 'xfrpc', _('Common Settings'));

		s.tab('general', _('General Settings'));
		s.tab('transport', _('Transport Settings'));
		s.tab('auth', _('Authentication'));

		o = s.taboption('general', form.Flag, 'enabled', _('Enabled'));
		o.default = '0';
		o.rmempty = false;

		o = s.taboption('general', form.ListValue, 'loglevel', _('Log level'));
		o.default = '7';

		for (let i = 0; i < LOG_LEVELS.length; i++)
			o.value(LOG_LEVELS[i][0], _(LOG_LEVELS[i][1]));

		o = s.taboption('general', form.Value, 'server_addr', _('Server address'),
			_('Server address specifies the address of the server to connect to.'));
		o.datatype = 'host';
		o.validate = validateRequired;

		o = s.taboption('general', form.Value, 'server_port', _('Server port'),
			_('Server port specifies the port to connect to the server on.'));
		o.datatype = 'port';
		o.placeholder = '7000';

		o = s.taboption('transport', form.ListValue, 'protocol', _('Protocol'),
			_('Transport protocol used to connect to the server.'));
		o.default = 'tcp';
		o.optional = true;

		for (let i = 0; i < PROTOCOLS.length; i++)
			o.value(PROTOCOLS[i], PROTOCOLS[i]);

		o = s.taboption('transport', form.ListValue, 'wire_protocol', _('Wire protocol'),
			_('FRP wire protocol version, v2 requires frps 0.69 or newer.'));
		o.default = 'v1';
		o.optional = true;

		for (let i = 0; i < WIRE_PROTOCOLS.length; i++)
			o.value(WIRE_PROTOCOLS[i], WIRE_PROTOCOLS[i]);

		o = s.taboption('transport', form.Flag, 'tls_enable', _('Enable TLS'),
			_('Enable TLS for the connection to the server.'));
		o.default = '0';

		o = s.taboption('transport', form.Value, 'tls_cert_file', _('TLS certificate file'));
		o.placeholder = '/etc/xfrpc-client.crt';
		o.depends('tls_enable', '1');

		o = s.taboption('transport', form.Value, 'tls_key_file', _('TLS key file'));
		o.placeholder = '/etc/xfrpc-client.key';
		o.depends('tls_enable', '1');

		o = s.taboption('transport', form.Value, 'tls_trusted_ca_file', _('TLS CA file'));
		o.placeholder = '/etc/xfrpc-ca.crt';
		o.depends('tls_enable', '1');

		o = s.taboption('transport', form.Value, 'tls_server_name', _('TLS server name'));
		o.placeholder = 'example.com';
		o.depends('tls_enable', '1');

		o = s.taboption('auth', form.ListValue, 'auth_method', _('Authentication method'));
		o.default = 'token';

		for (let i = 0; i < AUTH_METHODS.length; i++)
			o.value(AUTH_METHODS[i], AUTH_METHODS[i]);

		o = s.taboption('auth', form.Value, 'token', _('Token'),
			_('Token specifies the authorization token used to create keys to be sent to the server. The server must have a matching token for authorization to succeed.'));
		o.password = true;
		o.depends('auth_method', 'token');

		o = s.taboption('auth', form.Value, 'oidc_client_id', _('OIDC client ID'));
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Value, 'oidc_client_secret', _('OIDC client secret'));
		o.password = true;
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Value, 'oidc_audience', _('OIDC audience'));
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Value, 'oidc_scope', _('OIDC scope'));
		o.placeholder = 'openid';
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Value, 'oidc_token_endpoint_url', _('OIDC token endpoint URL'));
		o.datatype = 'url';
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Value, 'oidc_trusted_ca_file', _('OIDC trusted CA file'));
		o.depends('auth_method', 'oidc');

		o = s.taboption('auth', form.Flag, 'oidc_insecure_skip_verify', _('Skip OIDC TLS verify'));
		o.default = '0';
		o.depends('auth_method', 'oidc');

		addGrid(m, 'tcp', _('TCP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', validate: validateLocalEndpoint },
			{ name: 'local_port', title: 'Local port', datatype: 'port', validate: validateLocalEndpoint },
			{ name: 'remote_port', title: 'Remote port', datatype: 'port' },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true },
			...pluginFields(TCP_PLUGINS)
		]);

		addGrid(m, 'udp', _('UDP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'remote_port', title: 'Remote port', datatype: 'port' },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true }
		]);

		addGrid(m, 'http', _('HTTP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'custom_domains', title: 'Custom domains', validate: validateDomains },
			{ name: 'subdomain', title: 'Subdomain', validate: validateDomains },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true },
			...pluginFields(HTTP_PLUGINS)
		]);

		addGrid(m, 'https', _('HTTPS Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'custom_domains', title: 'Custom domains', validate: validateDomains },
			{ name: 'subdomain', title: 'Subdomain', validate: validateDomains },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true },
			...pluginFields(HTTPS_PLUGINS)
		]);

		addGrid(m, 'socks5', _('SOCKS5 Proxy'), _('Add new proxy...'), [
			{ name: 'remote_port', title: 'Remote port', datatype: 'port', required: true }
		]);

		addGrid(m, 'stcp', _('STCP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true }
		]);

		addGrid(m, 'xtcp', _('XTCP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true }
		]);

		addGrid(m, 'sudp', _('SUDP Proxy'), _('Add new proxy...'), [
			{ name: 'local_ip', title: 'Local IP', datatype: 'host', placeholder: '127.0.0.1', required: true },
			{ name: 'local_port', title: 'Local port', datatype: 'port', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true }
		]);

		addGrid(m, 'stcp_visitor', _('STCP Visitor'), _('Add new visitor...'), [
			{ name: 'server_name', title: 'Server name', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true },
			{ name: 'bind_addr', title: 'Bind address', placeholder: '127.0.0.1' },
			{ name: 'bind_port', title: 'Bind port', datatype: 'port', required: true },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true }
		]);

		addGrid(m, 'xtcp_visitor', _('XTCP Visitor'), _('Add new visitor...'), [
			{ name: 'server_name', title: 'Server name', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true },
			{ name: 'bind_addr', title: 'Bind address', placeholder: '127.0.0.1' },
			{ name: 'bind_port', title: 'Bind port', datatype: 'port', required: true },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true }
		]);

		addGrid(m, 'sudp_visitor', _('SUDP Visitor'), _('Add new visitor...'), [
			{ name: 'server_name', title: 'Server name', required: true },
			{ name: 'secret_key', title: 'Secret key', required: true },
			{ name: 'bind_addr', title: 'Bind address', placeholder: '127.0.0.1' },
			{ name: 'bind_port', title: 'Bind port', datatype: 'port', required: true },
			{ name: 'use_encryption', title: 'Encryption', flag: true },
			{ name: 'use_compression', title: 'Compression', flag: true }
		]);

		return m.render();
	}
});
