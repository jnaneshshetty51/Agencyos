"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
exports.id = "_rsc_lib_activity_ts";
exports.ids = ["_rsc_lib_activity_ts"];
exports.modules = {

/***/ "(rsc)/./lib/activity.ts":
/*!*************************!*\
  !*** ./lib/activity.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   logActivity: () => (/* binding */ logActivity)\n/* harmony export */ });\n/* harmony import */ var _lib_prisma__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @/lib/prisma */ \"(rsc)/./lib/prisma.ts\");\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @prisma/client */ \"@prisma/client\");\n/* harmony import */ var _prisma_client__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_prisma_client__WEBPACK_IMPORTED_MODULE_1__);\n\n\nasync function logActivity(action, entityType, entityId, actorId, details) {\n    try {\n        await _lib_prisma__WEBPACK_IMPORTED_MODULE_0__.prisma.activityLog.create({\n            data: {\n                action,\n                entityType,\n                entityId,\n                actorId,\n                details: details ?? _prisma_client__WEBPACK_IMPORTED_MODULE_1__.Prisma.JsonNull\n            }\n        });\n    } catch (error) {\n        console.error(\"Failed to log activity:\", error);\n    // We do not throw here to prevent breaking the main flow if logging fails\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9saWIvYWN0aXZpdHkudHMiLCJtYXBwaW5ncyI6Ijs7Ozs7OztBQUFzQztBQUNFO0FBRWpDLGVBQWVFLFlBQ2xCQyxNQUFjLEVBQ2RDLFVBQWtCLEVBQ2xCQyxRQUFnQixFQUNoQkMsT0FBZSxFQUNmQyxPQUErQjtJQUUvQixJQUFJO1FBQ0EsTUFBTVAsK0NBQU1BLENBQUNRLFdBQVcsQ0FBQ0MsTUFBTSxDQUFDO1lBQzVCQyxNQUFNO2dCQUNGUDtnQkFDQUM7Z0JBQ0FDO2dCQUNBQztnQkFDQUMsU0FBU0EsV0FBV04sa0RBQU1BLENBQUNVLFFBQVE7WUFDdkM7UUFDSjtJQUNKLEVBQUUsT0FBT0MsT0FBTztRQUNaQyxRQUFRRCxLQUFLLENBQUMsMkJBQTJCQTtJQUN6QywwRUFBMEU7SUFDOUU7QUFDSiIsInNvdXJjZXMiOlsiL1VzZXJzL2puYW5lc2hzaGV0dHkvRGVza3RvcC9BZ2VuY3lvcy9saWIvYWN0aXZpdHkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgcHJpc21hIH0gZnJvbSBcIkAvbGliL3ByaXNtYVwiO1xuaW1wb3J0IHsgUHJpc21hIH0gZnJvbSBcIkBwcmlzbWEvY2xpZW50XCI7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2dBY3Rpdml0eShcbiAgICBhY3Rpb246IHN0cmluZyxcbiAgICBlbnRpdHlUeXBlOiBzdHJpbmcsXG4gICAgZW50aXR5SWQ6IHN0cmluZyxcbiAgICBhY3RvcklkOiBzdHJpbmcsXG4gICAgZGV0YWlscz86IFByaXNtYS5JbnB1dEpzb25WYWx1ZVxuKSB7XG4gICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgcHJpc21hLmFjdGl2aXR5TG9nLmNyZWF0ZSh7XG4gICAgICAgICAgICBkYXRhOiB7XG4gICAgICAgICAgICAgICAgYWN0aW9uLFxuICAgICAgICAgICAgICAgIGVudGl0eVR5cGUsXG4gICAgICAgICAgICAgICAgZW50aXR5SWQsXG4gICAgICAgICAgICAgICAgYWN0b3JJZCxcbiAgICAgICAgICAgICAgICBkZXRhaWxzOiBkZXRhaWxzID8/IFByaXNtYS5Kc29uTnVsbCxcbiAgICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGNvbnNvbGUuZXJyb3IoXCJGYWlsZWQgdG8gbG9nIGFjdGl2aXR5OlwiLCBlcnJvcik7XG4gICAgICAgIC8vIFdlIGRvIG5vdCB0aHJvdyBoZXJlIHRvIHByZXZlbnQgYnJlYWtpbmcgdGhlIG1haW4gZmxvdyBpZiBsb2dnaW5nIGZhaWxzXG4gICAgfVxufVxuIl0sIm5hbWVzIjpbInByaXNtYSIsIlByaXNtYSIsImxvZ0FjdGl2aXR5IiwiYWN0aW9uIiwiZW50aXR5VHlwZSIsImVudGl0eUlkIiwiYWN0b3JJZCIsImRldGFpbHMiLCJhY3Rpdml0eUxvZyIsImNyZWF0ZSIsImRhdGEiLCJKc29uTnVsbCIsImVycm9yIiwiY29uc29sZSJdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(rsc)/./lib/activity.ts\n");

/***/ })

};
;