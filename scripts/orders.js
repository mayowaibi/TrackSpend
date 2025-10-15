function displayTotalSpent() {
	const timeFilter = document.getElementById("time-filter");
	if (!timeFilter) {
		console.log("TrackSpend(orders): time-filter select not found");
		return;
	}

	const containerDiv = timeFilter.closest("div");
	if (!containerDiv) {
		console.log(
			"TrackSpend(orders): Could not find containing div for time-filter"
		);
		return;
	}

	// Avoid inserting duplicate widget or running setup more than once
	if (window._trackspend_orders_initialized) {
		return;
	}
	if (containerDiv.querySelector("#trackspend-total-spent")) {
		window._trackspend_orders_initialized = true;
		return;
	}

	// Create display element
	const wrapper = document.createElement("div");
	wrapper.style.fontSize = "16px";
	wrapper.style.marginBottom = "10px";

	const label = document.createElement("span");
	label.style.fontWeight = "700";
	label.textContent = "Total Spent: ";

	const value = document.createElement("span");
	value.style.fontWeight = "400";
	value.textContent = "$0.00";

	wrapper.appendChild(label);
	wrapper.appendChild(value);
	wrapper.id = "trackspend-total-spent";

	if (containerDiv.nextSibling) {
		containerDiv.parentNode.insertBefore(wrapper, containerDiv.nextSibling);
	} else {
		containerDiv.parentNode.appendChild(wrapper);
	}

	// mark initialized so subsequent calls don't re-run setup
	window._trackspend_orders_initialized = true;

	function parsePriceString(text) {
		if (!text) return 0;
		let cleaned = text.replace(/[^\d.,]/g, "").trim();
		if (cleaned.includes(".") && cleaned.includes(",")) {
			cleaned = cleaned.replace(/,/g, "");
		} else if (cleaned.indexOf(",") > cleaned.indexOf(".")) {
			cleaned = cleaned.replace(/,/g, "");
		} else {
			if (!cleaned.includes(".") && cleaned.includes(",")) {
				cleaned = cleaned.replace(/,/g, ".");
			}
			cleaned = cleaned.replace(/,/g, "");
		}
		const num = parseFloat(cleaned);
		return isNaN(num) ? 0 : num;
	}

	function computeTotalFromOrderCards() {
		const orderCards = document.querySelectorAll("div.order-card");
		let total = 0;
		orderCards.forEach((card, idx) => {
			// find the first span inside the card that contains a '$'
			const spans = card.querySelectorAll("span");
			let priceText = "";
			for (let i = 0; i < spans.length; i++) {
				const t = spans[i].innerText || spans[i].textContent || "";
				if (t.includes("$")) {
					priceText = t.trim();
					break;
				}
			}
			if (priceText) {
				const parsed = parsePriceString(priceText);
				total += parsed;
			}
		});
		return total;
	}

	function updateDisplayedTotalFromOrders() {
		const total = computeTotalFromOrderCards();
		const formatted = total.toLocaleString(undefined, {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		});
		const el = document.getElementById("trackspend-total-spent");
		if (el) {
			const valueSpan = el.querySelector("span:last-child");
			if (valueSpan) {
				ordersUpdating = true;
				valueSpan.textContent = `$${formatted} (based on this page alone)`;
				// small timeout to allow DOM stabilisation before re-enabling observer
				setTimeout(() => (ordersUpdating = false), 50);
			}
		}
	}

	// debounce and observer for orders
	let ordersDebounce = null;
	let ordersUpdating = false;
	function scheduleOrdersUpdate() {
		if (ordersUpdating) return;
		if (ordersDebounce) clearTimeout(ordersDebounce);
		ordersDebounce = setTimeout(updateDisplayedTotalFromOrders, 200);
	}

	updateDisplayedTotalFromOrders();

	const ordersArea =
		document.getElementById("ordersContainer") ||
		document.querySelector("#orders") ||
		document.body;
	const ordersObserver = new MutationObserver((mutations) => {
		if (ordersUpdating) return;
		scheduleOrdersUpdate();
	});
	ordersObserver.observe(ordersArea, { childList: true, subtree: true });
	window._trackspend_orders_observer = ordersObserver;
}

displayTotalSpent();

function onDomContentLoadedOrders() {
	displayTotalSpent();
}
document.addEventListener("DOMContentLoaded", onDomContentLoadedOrders);

function onLoadOrders() {
	if (document.getElementById("trackspend-total-spent")) {
		window.removeEventListener("load", onLoadOrders);
		return;
	}
	displayTotalSpent();
}
window.addEventListener("load", onLoadOrders);
