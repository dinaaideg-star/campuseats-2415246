# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?

    Imperative UI development (plain DOM code) requires writing step-by-step instructions on how to manually create, update, or remove DOM elements to reflect state changes. In React, simply describe how the UI should look based on the data, and React automatically updates the DOM when the data changes to match the description.

2. Why must a component name start with a capital letter?

    To distinguish custom components from native HTML elements.

3. What does a fragment <>...</> do, and why not just use a < div > ?

    A fragment groups multiple elements so that a component can return a single parent element without adding extra HTML to the page. Using a < div > would create an extra wrapper element in the HTML structure, which can sometimes break CSS layouts (like Flexbox or CSS Grid containers) and create an unnecessary DOM element.

4. Name one benefit of splitting the UI into small components.

    Small components make code easier to read, maintain, test, debug, and reuse in different parts of the application without affecting the rest of it.


# Week 6 reflection

Answer in your own words (4–8 sentences each).

1.  Explain, step by step, what happens from the moment you click **Place order** until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call `setOrders` yourself. 
*`(M2 - Section 2 (design); A2 evidence)`*

    When clicking **Place order** on the Cart page, `handlePlaceOrder` function in `CartPage.jsx` runs and calls `placeOrders(user, cart, details)` from `src/services/orders.js` file. This function groups the cart items by vendor and uses `writeBatch` to create a new order document for each vendor in the `orders` collection in Firestore. Once the batch is committed to the cloud, the app calls `clearCart()` to empty the local cart and `navigate('/orders')` to the Orders page. 
    On the Orders page, the `useMyOrders` hook runs. Inside it, `subscribeToMyOrders` uses Firestore's `onSnapshot` listener to watch the `orders` collection for the specific `studentUid`. I never call `setOrders` because `onSnapshot` is a live listener. The moment `placeOrders` finishes writing the new documents to the cloud, Firebase automatically pushes the new data back to the listener and triggers the `setOrders` callback inside `useMyOrders`. Thus, the system updates instantly without having to manage the state manually.

2.  Why is `orders` a top-level collection, and why does each order copy `vendorName` and each item’s name and price instead of storing only IDs? 
*`(M2 - 2.1 “Why this shape?”)`*

    `orders` is a top-level collection because orders belong to the student, not the vendor. The system needs to query all orders for a specific student across all different shops using `where('studentUid', '==', uid)`. If orders were nested inside the vendor's subcollection, the student's complete order history will not be easy to see. <br>
    Moreover, copying `vendorName`, `item.name`, and `item.price` into the order document is necessary because menu data changes over time. If only the `itemId` were stored and the vendor later changed the price item from RM 9.00 to RM 12.00 or even deleted the item entirely, it will show the wrong price and the past order history would break. Hence, copying the data at the exact moment the order is placed will create a permanent, accurate snapshot of what the student actually paid for.

3.  Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line. 
*`(M2 - Section 3)`*

    My personal feature is "Dietary tags and filter". The data is held in the Firestore path `vendors/{vendorId}/menu/{itemId}`, specifically in the `tags` field, which is an array of strings. For example, `["vegetarian", "halal"]`. 
    The line of code in `src/services/vendors.js` file that reads and filters this data is: 
    `q = query(menuRef, where('tags', 'array-contains-any', tagsToQuery))`

Bug (Week 6): what happened, the cause, your fix. *`(M2 - Section 4.3)`*

*   When I first implemented the dietary filter, the menu page became incredibly slow and laggy. I realized that because `selectedTags` was being created as a brand new array on every render, React's `useEffect` in my `useVendor` hook thought the dependency had changed. This caused it to unsubscribe and resubscribe to Firestore in an infinite loop. This also caused me unable to view the database due to the limitation and I had to wait for 24 hours to be able to view it again. I fixed this by wrapping `selectedTags` in `useMemo`, which keeps the array identity stable unless the URL actually changes.

*   When I tried to place my order, I got a "WriteBatch.set() called with invalid data: undefined vendorName" error. I inspected and asked AI to help. I used `console.log` in my `placeOrders` function and realized the item in my cart was missing the vendorName property. I traced it back to `VendorPage.jsx` and realized I was passing the unfiltered `menu` array to `<MenuList />` instead of the mapped `items` array that actually had `vendorName` attached. Thus, I fixed it by changing `<MenuList items={menu} />` to `<MenuList items={items} />`.


# Week 7 reflection

Answer in your own words (4–8 sentences each).

1.  Copy one rule from your `firestore.rules` (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else. 
*`(M2 - 2.2 One rule explained)`*

    ```
    match /menu/{itemId} {
        allow read: if true;
        allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
    }
    ```

    Code Explanation:
    *   `allow read: if true;` - This means anyone, including who are not log in can read the menu items. This is necessary so students can see the menu.
    *   `allow write: if isAdmin() || ...` - To add, edit, or delete a menu item, the user must be an admin
    *   `... || (signedIn() && vendorOwner(vendorId) == request.auth.uid)` - OR, the user must be logged in `(signedIn())` AND they must be the actual owner of that specific shop. The `vendorOwner()` helper function looks up the shop's `ownerUid` in the database and compares it to the ID of the person trying to make the change. If they don't match, the condition fails and the write is blocked.

2.  For `users`, `vendors`, `menu` and `orders`: who can read and who can write each one, according to your rules? 
*`(M2 - 2.1 table (who reads / who writes))`*

    | Rules | Explanation |
    | :---: | :--- |
    | Users | - Only the user themselves or an admin can read their profile. <br> - A user can create their own profile but it must start with the 'student' role. <br> Only an admin can delete users or update roles, such as approving a vendor. |
    | Vendors (Shops) | - Anyone can read a shop if it is `approved: true`. <br> The shop owner can also read their own shop even if it's pending. <br> - Only an admin or the shop owner can write to it, but the owner is not allowed to change the `approved` status or the `ownerUid` because they can't give their shop away.
    | Menu | - Everyone can read the menu. <br> - Only the admin or the specific vendor who owns the shop can write (add, edit, or delete) menu items.
    | Orders | - The only people that can read it are the student who placed it, the vendor who owns the shop, or an admin. <br> - A student can create an order if the `vendorOwnerUid` matches the shop, and update the `pickupTime` or delete the order if the status is still 'Received'. <br> The vendor can only update the `status` field, such as to 'Preparing'.

3.  Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it? 
*`(M2 - 2.2)`*

    Hiding buttons in React is only a User Interface (UI) trick. If a student knows how to use the browser Developer Tools (F12), they can open the Console and type Firestore commands directly, like `updateDoc(doc(db, 'vendors/.../menu/...'), { price: 0 })`. React cannot stop this because the code is running in the browser, which the user controls. <br>
    What actually stops them is the Firestore Security Rules. When the student tries to send that command from the console, the request goes to Google's servers first. Then, Google checks the rules and rejects the request with a `permission-denied` error if they see that the student's UID does not match the `vendorOwner` before it ever touches the database.

# Week 8 reflection

Answer in your own words (4–8 sentences each).

1.  List your tests (at least 3). For each: what it checks, and what bug it would catch. 
*`(M2 - 4.1 Tests)`*

    *   `validation.test.js` <br>
    It checks pure checkout validation function and ensures users can't submit an empty form or a pickup time outside of operating hours such as 23:15. This would detect an error where the user accidentally schedules an order while the campus is closed.

    *   `MenuItemCard.test.jsx` <br>
    It is a component test that checks whether the food item renders correctly and the "Add to cart" button works. It also checks if the button is disabled when an item is "Sold out". This would catch a UI bug where the user could still click and add an unavailable item to their cart.

    *   `ProtectedRoute.test.jsx` <br>
    It checks routing security and mocks the authentication hook to prove that a guest is kicked to the login page, while a logged-in user can see the page. This would catch a major security bug where an unauthenticated user could access the Cart or Orders pages just by typing the URL.

    *   `features.test.js` <br>
    This tests my personal feature (Dietary tags and filter). It checks the pure `filterByTags` function to ensure it returns all items when no tags are ticked, correctly filters by one or two tags, and handles the edge case where no items match the tags. This would catch a logic bug where the filter crashes or shows the wrong food items when the user selects specific dietary requirements.

2.  Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix. 
*`(M2 - 4.2 Deployment)`*

    For the deployment, the steps I ran are as follows: <br>
    1. I ran `firebase init hosting` in the VS Code terminal, selected my existing project (campuseats-2415246), set the public directory to `dist`, answered "Yes" to configuring it as a single-page app, and "No" to deploying GitHub. 
    2. I added a deploy script to `package.json` (`"deploy": "npm run build && firebase deploy"`). 
    3. I ran `npm run deploy`, which built the app and uploaded it to Firebase Hosting. <br>
    
    My live URL is https://campuseats-2415246.web.app.

    One problem I hit was that after deploying, one of my menu item photos, which is Butter Croissant, failed to load on the live site, even though it worked perfectly on `localhost`. I opened Chrome DevTools (F12) → Network tab, filtered by Img, and saw that the request for that image returned a 403 (Forbidden) error. This happened because the image host blocks "hotlinking", where it refuses to display its image when the page requesting it is not `localhost`. The fix was to go into the Firebase Console, open the Butter Croissant menu document, and replace the `photoUrl` with a direct link from a host that allows hotlinking. Since my app uses onSnapshot, the live site updated the image instantly without having to redeploy.

3.  One decision from Weeks 5–8 you would make differently now, and why. 
*`(M2 - 4.4 One thing I would change)`*

    I wish I had started writing automated tests in the early weeks instead of waiting until Week 8. Before I set up Vitest, whenever I changed a small piece of logic, such as the checkout validation or the cart quantity, I had to manually open the browser, log in, click through the menu, and add items to the cart just to see if it still worked. Now that I have automated tests for `validateCheckout` and `MenuItemCard`, I can break the code, fix it, and know instantly if it works without clicking anything. If I had set up testing earlier, I would have saved hours of manual clicking and debugging.
