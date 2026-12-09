// A state on the right of a list item (styled like kirby-explorer's badges in index.css)
const badge = (text, theme) => ({ text, theme, variant: "filled", size: "xs" });

// HTML for the text and info of list items: Kirby 6 only renders HTML marked as trusted (this.$h),
// plain strings are escaped there – Kirby 5 renders the string as it is. Only for escaped values!
const trusted = (vm, html) => (html && typeof vm.$h === "function" ? vm.$h(html) : html);

// Kirby's icon inside a text of a list item (same markup as <k-icon>). Kirby 6 no longer puts the icon
// sprite into the page – then it comes from its URL; Kirby 5 has it in the page (#icon-…)
const icon = (type) => {
	const href = (window.panel?.urls?.icons ?? "") + "#icon-" + type;
	return `<svg class="k-icon" data-type="${type}" aria-hidden="true"><use href="${href}" xlink:href="${href}"></use></svg>`;
};

// Without a live website (setting `backupOnly`) the button only backs up the content: these texts have their own
// version (`kirbydesk.workflow.backup.…`). Set by the view – the dialog only opens from there
let backup = false;
const BACKUP_TEXTS = ["publish.content", "running", "running.text", "done", "done.text", "error.headline", "error", "error.unknown", "changes.none"];
const text = (vm, key, data) => vm.$t("kirbydesk.workflow." + (backup && BACKUP_TEXTS.includes(key) ? "backup." : "") + key, data);

// Kirby list items for changed pages and files – in „Changes“ and in the drawer of a past publish. Like the file
// list of kirby-explorer: the title opens it in the Panel, below it the parent pages as links into the Panel,
// on the right the state
const changeItems = (vm, list) => {
	const escape = vm.$helper.string.escapeHTML;
	const themes = { changed: "notice", new: "positive", deleted: "negative" };
	return list.map((item, index) => ({
		id: index,
		text: trusted(vm, escape(item.title)),
		info: trusted(vm, item.crumbs.map((crumb) => `<a href="${escape(crumb.panel)}">${escape(crumb.title)}</a>`).join(" › ")),
		link: item.panel ?? false,
		image: item.image ? { src: item.image, cover: true, back: "pattern" } : { icon: item.type === "file" ? "file" : "page", back: "black" },
		buttons: [badge(vm.$t("kirbydesk.workflow.status." + item.status), themes[item.status])]
	}));
};

// Panel side of kirby-workflow: the view „Workflow“ with the tabs Changes, History and GitHub.
// The confirmation is a Kirby text dialog built on the server (index.php).
panel.plugin("kirbydesk/workflow", {
	icons: {
		// The KirbyDesk mark (menu bar icon of the app) – 19 of 24 pt, like the margin of Kirby's own icons
		kirbydesk: '<g transform="translate(2.5 2.5) scale(0.019)"><path d="M952.6344646,676.0140395c-26.4108123-56.3598909-62.6777624-115.9610355-106.7027047-176.0135203,44.0245714-60.0522623,80.2915215-119.6542228,106.7027047-176.0157451,27.3847607-58.4413504,43.0604864-111.0513214,46.5917073-156.3692499,4.2479069-54.565432-8.9087388-97.5434521-39.1032882-127.7385947C933.662458,13.4165037,897.2099586,0,851.7798996,0c-6.266256,0-12.7923699.2604513-19.3956107.7748277-45.3149621,3.5288478-97.9261196,19.2039802-156.3704365,46.591114-114.9723293,53.8760371-243.4246436,148.682081-361.6950335,266.9530642-37.8477529,37.8473079-73.2766906,76.7385716-105.7459615,115.8955519-34.3580618-48.7855199-62.8633117-96.8055562-84.1912454-142.319194-22.6978243-48.4380043-36.118481-92.3142549-38.8113929-126.8836738-2.2313377-28.6543865,2.6294306-49.1754552,14.4470364-60.993061,9.9386783-9.9374917,26.1738699-14.9762449,48.2546798-14.9762449,14.5051782,0,31.1046456,2.1909944,49.3380147,6.5118752,56.9029674,13.484138,139.2815105,51.8909119,209.8685522,97.8448399l1.6972346,1.1042481,69.6692328-58.8673277-10.8836299-7.0857282C389.1205438,73.2229985,283.6698147,24.5405616,217.2227024,8.7930486,192.7835922,3.0014191,169.7481898.0652611,148.7554611.0652611,91.6697625.0652611,58.0377309,21.7147542,39.8767424,39.8769294,9.6798199,70.0732586-3.4756393,113.0506854.7746407,167.6155241c3.5288478,45.3155554,19.2039802,97.9255264,46.591114,156.3698432,26.4101449,56.3603358,62.6768725,115.9619255,106.7018889,176.0144844-44.0250164,60.0523365-80.2916698,119.6537036-106.7018889,176.0141878-27.3871338,58.4443168-43.0622662,111.0554743-46.591114,156.3692499-4.25028,54.565432,8.9051791,97.5428588,39.1021016,127.7397813,18.1621751,18.1627684,51.790647,39.8128548,108.8549874,39.8128548,22.4842424,0,47.2905948-3.3674748,73.729069-10.0086857,64.3468902-16.1610313,151.9463245-59.3188161,240.3360118-118.4086249l11.0722198-7.4011323-67.6874448-56.2972995c-75.6625786,50.5821294-146.3564113,85.0281453-204.4388254,99.6169764-19.926599,5.0049361-37.9374869,7.5430012-53.5319329,7.5430012-22.0262279,0-38.2406546-5.0464659-48.1929784-14.999383-11.8181991-11.8181991-16.6789674-32.3386745-14.4476297-60.9918744,2.6929119-34.5694189,16.1135686-78.4450762,38.8113929-126.8842671,21.3279337-45.5135636,49.8331095-93.5336,84.1910971-142.319194,32.4693451,39.1574253,67.8984311,78.0490598,105.7461098,115.8967385,118.2697967,118.2697967,246.7227042,213.0752473,361.6950335,266.9524709,58.4431303,27.3859473,111.0542878,43.061673,156.3680633,46.5893342,6.6008676.5149697,13.125795.7760143,19.3932375.7760143,45.4336187,0,81.8861181-13.4165037,108.3465438-39.8769294,30.195736-30.195736,43.3523817-73.1731627,39.1044748-127.7397813-3.5312209-45.3161487-19.2069466-97.9261196-46.5917073-156.3692499ZM899.9805907,899.9807776c-9.9303723,9.9303723-26.161411,14.9661591-48.2422209,14.9661591-4.0497503,0-8.3391871-.1744252-12.7496535-.5185294-34.5706054-2.6923186-78.4462628-16.1123821-126.8842671-38.8113929-106.2629336-49.7942494-226.1737513-138.6063543-337.6445238-250.0771268-41.0689092-41.0691317-79.0484451-83.2841897-113.1481321-125.5400359,34.099687-42.2558462,72.0792229-84.4708301,113.1481321-125.5397393,111.4701792-111.4701792,231.3815902-200.2828774,337.6433372-250.0777201,48.4403774-22.6984176,92.3160348-36.1190743,126.8854536-38.8119862,4.411653-.3435109,8.7010897-.5179361,12.7508401-.5179361,22.0796233,0,38.310662,5.0351936,48.2422209,14.9655658,11.8181991,11.8181991,16.6783741,32.3392677,14.4464431,60.9936542-2.6911321,34.5682323-16.1123821,78.4438897-38.8113929,126.8836738-21.3271921,45.5133412-49.8320712,93.5335258-84.1900588,142.3194907-32.4689743-39.1572028-67.8976154-78.0487631-105.744775-115.8964418-32.7717711-32.7711778-63.0351413-60.831688-95.2385473-88.3084075l-.5250555-.4473354-68.1367084,53.6389463,6.9460842,5.9260823c32.8524576,28.0290661,67.234399,59.7548792,96.811934,89.3324141,41.0692059,41.0692059,79.0487418,83.2841897,113.1483546,125.5400359-34.0993162,42.2555496-72.0784071,84.4705334-113.147168,125.5397393-29.7484005,29.7460274-65.664572,60.4721584-97.3518216,87.5816358l-6.9147144,5.915329,68.6553862,53.1678795c31.4321379-26.8903334,63.9284032-54.6998848,95.7522563-86.5237378,37.8471596-37.8467888,73.2758749-76.7379041,105.7450716-115.8951811,34.357691,48.7854457,62.8623476,96.8052596,84.1897622,142.3188232,22.6990109,48.4391909,36.1202609,92.3148482,38.8113929,126.8842671,2.231931,28.6531999-2.6294306,49.1736753-14.4476297,60.9918744Z"/><path d="M589.9306273,772.2053994l-.0008899-.0006674c-.0560653.0479818-.1125013.0962602-.1685666.144242l.1694565-.1435745Z"/></g>',
		// Remix Icon „upload-cloud-2-line“ (Apache 2.0), like Kirby's own icons
		"cloud-upload": '<path d="M12 12.586l4.243 4.242-1.415 1.415L13 16.415V22h-2v-5.587l-1.828 1.83-1.415-1.415L12 12.586zM12 2a7.001 7.001 0 0 1 6.954 6.194 5.5 5.5 0 0 1-.953 10.784v-2.014a3.5 3.5 0 1 0-1.112-6.91 5 5 0 1 0-9.777 0 3.5 3.5 0 0 0-1.292 6.88l.18.03v2.014a5.5 5.5 0 0 1-.954-10.784A7 7 0 0 1 12 2z"/>'
	},
	components: {
		// The question before publishing – built like the activation question of kirby-explorer. After „Publish“ it
		// stays open: first while publishing runs, then with the result. The view watches the run and reports the
		// end (`workflow.finished`); closed early, the view reports it itself
		"k-workflow-publish-dialog": {
			extends: "k-text-dialog",
			props: {
				headline: String,
				// Opened again with the button while it runs: straight to the progress
				running: Boolean
			},
			data() {
				// confirm → running → done | failed
				return { state: this.running ? "running" : "confirm", reason: null };
			},
			computed: {
				heading() {
					return {
						confirm: this.headline,
						running: text(this, "running"),
						done: text(this, "done"),
						failed: text(this, "error.headline")
					}[this.state];
				},
				// Only while it runs: Kirby's spinner shows that something happens. The result is told by the box
				headingIcon() {
					return this.state === "running" ? "loader" : null;
				},
				box() {
					return {
						confirm: { theme: "notice", text: this.text },
						running: { theme: "info", text: text(this, "running.text") },
						done: { theme: "positive", text: text(this, "done.text") },
						// GitHub's reason – without one the headline says it all
						failed: this.reason ? { theme: "negative", text: this.reason } : null
					}[this.state];
				},
				// Kirby's own buttons: after the question one plain button – „Hide“ while it runs (it goes on), „Close“ at
				// the end. Only the icon and the box have colour. Own names – Kirby's dialogs already have `cancel`,
				// `submit`, `close` (methods) and `icon` (prop)
				// „Hide“ without Kirby's X – an X reads as „Cancel“, but publishing goes on
				cancelOption() {
					return { confirm: true, running: { text: this.$t("kirbydesk.workflow.hide"), icon: null } }[this.state] ?? this.$t("close");
				},
				submitOption() {
					return this.state === "confirm" ? this.submitButton : false;
				}
			},
			created() {
				this.$panel.events.on("workflow.finished", this.finished);
			},
			// Kirby 6 (Vue 3): unmounted – Kirby 5 (Vue 2): destroyed
			unmounted() {
				this.$panel.events.off("workflow.finished", this.finished);
			},
			destroyed() {
				this.$panel.events.off("workflow.finished", this.finished);
			},
			methods: {
				async start() {
					this.state = "running";
					let result;
					try {
						result = await this.$api.post("workflow/publish");
					} catch (e) {
						result = { error: e.message };
					}
					if (result.error) {
						this.state = "failed";
						this.reason = result.error;
						return;
					}
					this.$panel.events.emit("workflow.started", { watched: true });
				},
				finished(status) {
					this.state = status.failed ? "failed" : "done";
					this.reason = status.failed?.message ?? null;
				},
				// Return: publish after the question, close at the end – not while it runs
				onSubmit() {
					if (this.state === "confirm") this.start();
					else if (this.state !== "running") this.dismiss();
				},
				// Closed while it runs: the view reports the end. Closed after the result: now the lists update
				dismiss() {
					if (this.state === "running") this.$panel.events.emit("workflow.unwatched");
					if (this.state === "done" || this.state === "failed") this.$panel.events.emit("workflow.acknowledged");
					this.$emit("cancel");
				}
			},
			template: `
				<k-dialog ref="dialog" class="k-workflow-publish-dialog" v-bind="$props" :cancel-button="cancelOption" :submit-button="submitOption" @cancel="dismiss" @submit="onSubmit">
					<p class="k-workflow-dialog-headline"><k-icon v-if="headingIcon" :type="headingIcon" />{{ heading }}</p>
					<k-box v-if="box" :theme="box.theme" :text="box.text" />
				</k-dialog>
			`
		},
		// What one publish brought live – same list as „Changes“
		"k-workflow-commit-drawer": {
			extends: "k-text-drawer",
			props: { commit: String },
			// Opens at once – the list follows (`null` while loading)
			data() {
				return { list: null, error: null };
			},
			computed: {
				listItems() {
					return changeItems(this, this.list ?? []);
				},
				count() {
					return this.$t(this.list?.length === 1 ? "kirbydesk.workflow.count.one" : "kirbydesk.workflow.count", { count: this.list?.length ?? 0 });
				}
			},
			async created() {
				const result = await this.$api.get("workflow/commit/" + this.commit).catch((e) => ({ data: null, error: e.message }));
				this.list = result.data ?? [];
				this.error = result.error;
			},
			// Kirby focuses the first button (the one at the top right) – nothing to type here, so no focus
			mounted() {
				setTimeout(() => document.activeElement?.blur(), 50);
			},
			template: `
				<k-drawer ref="drawer" class="k-workflow-commit-drawer" v-bind="$props" @cancel="$emit('cancel')" @submit="$emit('submit')">
					<!-- While loading: the spinner at the top right, in place of the check button -->
					<template #options>
						<k-button v-if="list === null" icon="loader" class="k-drawer-option k-workflow-loading" />
					</template>
					<template v-if="list === null" />
					<k-box v-else-if="error" theme="negative" icon="alert" :text="error" />
					<!-- The number as Kirby's section label above the list -->
					<k-section v-else :label="count">
						<k-items :items="listItems" layout="list" class="k-workflow-items k-workflow-two-lines" />
					</k-section>
				</k-drawer>
			`
		},
		"k-workflow-view": {
			props: {
				// Requested tab (`?tab=`), otherwise the first
				tab: String,
				// Is a content repository set up? Then there is a tab „Changes“
				hasChanges: Boolean,
				// No live website yet: the button only backs up the content
				backup: Boolean
			},
			// Everything from GitHub loads after the page shows: `null` = still loading, then { data, error }
			data() {
				return {
					// From the address (/workflow/history) – survives a reload
					selected: this.tab,
					connection: null,
					changes: null,
					history: null,
					github: null,
					running: false,
					// The dialog is open and shows the end itself
					watched: false,
					timer: null
				};
			},
			computed: {
				// Like Kirby's Save and Discard: only when there is something – or while it runs (opens the progress).
				// Hidden while „Changes“ loads, so it doesn't flash. Without a comparison (no content repository, or it
				// failed) it stays – the plugin can't tell
				showPublish() {
					if (this.running || !this.hasChanges || this.changes?.error) return true;
					return this.changes?.data?.length > 0;
				},
				// Settings with the key open on the web (only without a separate public folder): their address – then only
				// this message, no tabs, no button
				exposed() {
					return this.connection?.data?.exposed ?? null;
				},
				// Without the scheme – here and not in the template: a template literal swallows the backslashes of a
				// regular expression, and Vue then silently renders nothing at all
				exposedAddress() {
					return this.exposed?.replace(/^https?:\/\//, "") ?? "";
				},
				// GitHub's answer when there is no connection – then only this message, no tabs, no button
				connectionError() {
					return this.connection?.error ?? null;
				},
				changeItems() {
					return changeItems(this, this.changes.data);
				},
				historyItems() {
					return this.history.data.entries.map((entry, index) => ({
						id: index,
						// Kirby's clock icon in front of the date and its user icon in front of the name – not as columns of their own
						text: trusted(this, icon("clock") + this.$helper.string.escapeHTML(entry.date)),
						info: entry.by ? trusted(this, icon("user") + this.$helper.string.escapeHTML(entry.by)) : "",
						// With changes: opens what this publish brought live
						link: entry.commit ? () => this.$panel.drawer.open({
							component: "k-workflow-commit-drawer",
							props: { icon: "clock", title: entry.title, commit: entry.commit }
						}) : false,
						buttons: entry.failed ? [badge(entry.reason
							? this.$t("kirbydesk.workflow.failed.reason", { reason: entry.reason })
							: this.$t("kirbydesk.workflow.failed"), "negative")] : []
					}));
				},
				contentItems() {
					const content = this.github.data.content;
					return [
						this.row("content", this.$t("kirbydesk.workflow.content.repository"), this.repoLink(content.repository)),
						this.right("compare", this.$t("kirbydesk.workflow.compare"), content.compare),
						this.right("start", this.$t("kirbydesk.workflow.start"), this.github.data.publish)
					];
				},
				codeItems() {
					const code = this.github.data.code;
					const items = [this.row("code", this.$t("kirbydesk.workflow.code.repository"), this.repoLink(code.repository))];
					if (code.last) {
						const text = this.$helper.string.escapeHTML(code.last.date + (code.last.by ? " · " + code.last.by : ""));
						items.push({
							...this.row("last", this.$t("kirbydesk.workflow.last"), code.last.failed ? "" : text),
							buttons: code.last.failed ? [badge(this.$t("kirbydesk.workflow.failed") + " · " + code.last.date, "negative")] : []
						});
					}
					return items;
				},
				// The selected tab before the list of tabs is known – only for the spinner
				shown() {
					return this.selected ?? (this.hasChanges ? "changes" : "history");
				},
				// The requested tab – or the first one, if it is hidden (no history yet)
				current() {
					return this.tabs.find((tab) => tab.name === this.selected)?.name ?? this.tabs[0]?.name;
				},
				// Switching tabs only shows what is already loaded – no new page
				tabs() {
					// While the shown tab loads, its icon turns into Kirby's spinner (like kirby-explorer) – the others load
					// quietly in the background (number of changes, whether there is a history)
					const tab = (name, label, icon, badge = null) => ({ name, label, icon: this[name] === null && name === this.shown ? "loader" : icon, badge, click: () => this.select(name) });
					const tabs = [];
					if (this.hasChanges) {
						tabs.push(tab("changes", this.$t("kirbydesk.workflow.changes"), "edit", this.changes?.data?.length || null));
					}
					// Before the first publish there is no history – no tab (while loading it stays, to not jump)
					if (this.history === null || this.history.error || this.history.data?.entries?.length) {
						tabs.push(tab("history", this.$t("kirbydesk.workflow.history"), "clock"));
					}
					tabs.push(tab("github", "GitHub", "github"));
					return tabs;
				}
			},
			// Kirby keeps this view when the address changes (e.g. „Workflow“ in the breadcrumb → first tab) and only
			// passes the new tab
			watch: {
				tab(name) {
					this.selected = name;
				}
			},
			async created() {
				this.$panel.events.on("workflow.started", this.started);
				this.$panel.events.on("workflow.unwatched", this.unwatched);
				this.$panel.events.on("workflow.acknowledged", this.load);
				backup = this.backup;
				this.load();
			},
			// Kirby 6 (Vue 3): unmounted – Kirby 5 (Vue 2): destroyed
			unmounted() {
				this.teardown();
			},
			destroyed() {
				this.teardown();
			},
			methods: {
				// For the template – it can't call the module's function itself
				backupText(key) {
					return text(this, key);
				},
				teardown() {
					this.$panel.events.off("workflow.started", this.started);
					this.$panel.events.off("workflow.unwatched", this.unwatched);
					this.$panel.events.off("workflow.acknowledged", this.load);
					clearTimeout(this.timer);
				},
				// All at once in the background – each tab fills as soon as its part arrives. Again after publishing:
				// the shown tab turns into the spinner until its part is there
				async load() {
					this.changes = this.history = this.github = null;
					const get = async (part) => {
						try {
							return await this.$api.get("workflow/" + part);
						} catch (e) {
							return { data: null, error: e.message };
						}
					};
					this.connection = await get("connection");
					if (this.connectionError || this.exposed) return;
					const parts = ["history", "github"].concat(this.hasChanges ? ["changes"] : []);
					parts.forEach(async (part) => (this[part] = await get(part)));
					this.poll();
				},
				// Through Kirby, so it always knows the tab (breadcrumb, reload). The view stays the same, the data loaded
				// stays – only the tab changes
				select(name) {
					this.selected = name;
					this.$go("workflow/" + name);
				},
				// Only while publishing runs: is it done? Then say so and show the new state
				async poll() {
					let status = null;
					try {
						// Quietly (`silent`): no loading state – otherwise the Panel shows the busy cursor every few seconds
						status = (await this.$api.get("workflow/status", null, null, true)).data;
					} catch (e) {
						status = null;
					}
					// No answer (GitHub or the server not reachable for a moment): while it runs, ask again later
					if (!status) {
						clearTimeout(this.timer);
						if (this.running) this.timer = setTimeout(this.poll, 5000);
						return;
					}
					const wasRunning = this.running;
					this.running = Boolean(status.running);
					if (wasRunning && !this.running && this.watched) {
						// The dialog shows the result – the lists update when it is closed
						this.watched = false;
						this.$panel.events.emit("workflow.finished", status);
					} else if (wasRunning && !this.running) {
						if (status.failed) {
							const reason = status.failed.message;
							this.$panel.notification.error(reason
								? text(this, "error", { reason })
								: text(this, "error.unknown"));
						} else {
							this.$panel.notification.success(text(this, "done"));
						}
						this.load();
					}
					clearTimeout(this.timer);
					if (this.running) this.timer = setTimeout(this.poll, 5000);
				},
				started(event) {
					this.running = true;
					this.watched = Boolean(event?.watched);
					clearTimeout(this.timer);
					this.timer = setTimeout(this.poll, 3000);
				},
				unwatched() {
					this.watched = false;
				},
				// While it runs the button opens the progress again – it then shows the end like after „Publish“
				publish() {
					if (this.running) {
						this.watched = true;
						this.$panel.dialog.open({ component: "k-workflow-publish-dialog", props: { size: "medium", running: true } });
						return;
					}
					this.$panel.dialog.open("workflow/publish");
				},
				row(id, label, info) {
					// info: escaped text or HTML of this plugin (links to GitHub)
					return { id, text: trusted(this, this.$helper.string.escapeHTML(label)), info: trusted(this, info), link: false };
				},
				// A permission: „allowed“ as info, missing as a red badge
				right(id, label, allowed) {
					return {
						...this.row(id, label, allowed ? this.$t("kirbydesk.workflow.allowed") : ""),
						buttons: allowed ? [] : [badge(this.$t("kirbydesk.workflow.missing"), "negative")]
					};
				},
				repoLink(repository) {
					const name = this.$helper.string.escapeHTML(repository);
					return `<a href="https://github.com/${name}" target="_blank">${name}</a>`;
				}
			},
			template: `
				<k-panel-inside class="k-workflow-view">
					<k-header>
						{{ $t("kirbydesk.workflow") }}
						<template v-if="!connectionError && !exposed && current === tabs[0]?.name && showPublish" #buttons>
							<k-button
								:icon="running ? 'loader' : 'cloud-upload'"
								:text="running ? backupText('running') : backupText('publish.content')"
								variant="filled"
								size="sm"
								@click="publish"
							/>
						</template>
					</k-header>
					<!-- Like Kirby's own errors (e.g. a section that could not be loaded): bold start, then the error -->
					<k-box v-if="exposed" theme="negative" icon="alert">
						<k-text size="small">
							<strong>{{ $t("kirbydesk.workflow.exposed") }}:</strong>
							{{ exposedAddress }}. {{ $t("kirbydesk.workflow.exposed.hint", { option: "kirbydesk.workflow.settings" }) }}
						</k-text>
					</k-box>
					<k-box v-else-if="connectionError" theme="negative" icon="alert">
						<k-text size="small">
							<strong>{{ $t("kirbydesk.workflow.connection") }}:</strong>
							{{ connectionError.replace(/^GitHub: /, "") }}. {{ $t("kirbydesk.workflow.connection.hint") }}
						</k-text>
					</k-box>
					<k-tabs v-else :tab="current" :tabs="tabs" theme="notice" />

					<template v-if="connectionError || exposed" />

					<template v-else-if="current === 'changes'">
						<template v-if="!changes" />
						<k-box v-else-if="changes.error" theme="negative" icon="alert" :text="changes.error" />
						<k-empty v-else-if="changes.data.length === 0" icon="check">{{ backupText("changes.none") }}</k-empty>
						<k-items v-else :items="changeItems" layout="list" class="k-workflow-items k-workflow-two-lines" />
					</template>

					<template v-else-if="current === 'history'">
						<template v-if="!history" />
						<k-box v-else-if="history.error" theme="negative" icon="alert" :text="history.error" />
						<!-- One line: date, the person on the right (Kirby's list info) -->
						<template v-else>
							<k-items :items="historyItems" layout="list" class="k-workflow-items" />
							<p v-if="history.data.more" class="k-workflow-more">
								<a :href="history.data.url" target="_blank"><k-icon type="github" />{{ $t("kirbydesk.workflow.history.more") }}</a>
							</p>
						</template>
					</template>

					<template v-else-if="current === 'github'">
						<template v-if="!github" />
						<k-box v-else-if="github.error" theme="negative" icon="alert" :text="github.error" />
						<template v-else>
							<k-section v-if="github.data.content" :label="$t('kirbydesk.workflow.content')">
								<k-items :items="contentItems" layout="list" class="k-workflow-items" />
							</k-section>
							<k-section :label="$t('kirbydesk.workflow.code')">
								<k-items :items="codeItems" layout="list" class="k-workflow-items" />
							</k-section>
						</template>
					</template>
				</k-panel-inside>
			`
		}
	}
});
