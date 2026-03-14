function displayTotalPrice() {
	const wishlistInfo = document.getElementById("wl-list-info");

	if (wishlistInfo) {
		if (document.getElementById("trackspend-total-price")) {
			return;
		}

		// Create a new div for total price
		const totalPriceDiv = document.createElement("div");

		totalPriceDiv.style.fontSize = "16px";
		totalPriceDiv.style.marginTop = "10px";
		totalPriceDiv.style.marginBottom = "10px";

		const labelSpan = document.createElement("span");
		labelSpan.style.fontWeight = "700";
		labelSpan.textContent = "Total Price: ";

		const priceSpan = document.createElement("span");
		priceSpan.style.fontWeight = "400";
		priceSpan.textContent = "$0.00";

		totalPriceDiv.appendChild(labelSpan);
		totalPriceDiv.appendChild(priceSpan);
		totalPriceDiv.id = "trackspend-total-price";

		// Insert the total price div after the wishlist info div
		if (wishlistInfo.nextSibling) {
			wishlistInfo.parentNode.insertBefore(
				totalPriceDiv,
				wishlistInfo.nextSibling,
			);
		} else {
			wishlistInfo.parentNode.appendChild(totalPriceDiv);
		}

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

		function computeTotal() {
			const itemsContainer =
				document.getElementById("wl-item-view") ||
				wishlistInfo.closest("#g-items, #g-items-root, #g-items-outer") ||
				document.body;
			const priceSpans = itemsContainer.querySelectorAll("span.a-price");
			let total = 0;
			priceSpans.forEach((span) => {
				const text = span.innerText || span.textContent || "";
				const match = text.match(/\$?\s*[0-9.,]+/);
				const priceText = match ? match[0] : text;
				total += parsePriceString(priceText);
			});
			return total;
		}

		function updateDisplayedTotal() {
			const total = computeTotal();
			const formatted = total.toLocaleString(undefined, {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2,
			});
			priceSpan.textContent = `$${formatted} (based on the items with prices on this page)`;
			console.log("TrackSpend: Updated total to", priceSpan.textContent);
		}

		// Debounced observer handler
		let debounceTimer = null;
		function scheduleUpdate() {
			if (debounceTimer) clearTimeout(debounceTimer);
			debounceTimer = setTimeout(() => {
				updateDisplayedTotal();
			}, 250);
		}

		updateDisplayedTotal();

		const itemsContainer =
			document.getElementById("wl-item-view") ||
			wishlistInfo.closest("#g-items, #g-items-root, #g-items-outer") ||
			document.body;
		const observer = new MutationObserver((mutations) => {
			scheduleUpdate();
		});
		observer.observe(itemsContainer, { childList: true, subtree: true });
		window._trackspend_observer = observer;
	} else {
		console.log("TrackSpend: Could not find wishlist info div");
	}
}

console.log("TrackSpend: Content script loaded");
displayTotalPrice();

function onDomContentLoaded() {
	console.log("TrackSpend: DOMContentLoaded event fired");
	displayTotalPrice();
}
document.addEventListener("DOMContentLoaded", onDomContentLoaded);

function onLoad() {
	console.log("TrackSpend: Load event fired");
	if (document.getElementById("trackspend-total-price")) {
		console.log(
			"TrackSpend: Total already present on load; removing load listener",
		);
		window.removeEventListener("load", onLoad);
		return;
	}
	displayTotalPrice();
}
window.addEventListener("load", onLoad);
