(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback);
            const remove = async () => {
              const callbackId = await call;
              removeListener({
                eventName,
                callbackId
              }, callback);
            };
            const p = new Promise((resolve) => call.then(() => resolve({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          this.listeners[eventName].splice(index, 1);
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
    }
  });

  // node_modules/@capacitor-community/text-to-speech/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    TextToSpeechWeb: () => TextToSpeechWeb
  });
  var TextToSpeechWeb;
  var init_web = __esm({
    "node_modules/@capacitor-community/text-to-speech/dist/esm/web.js"() {
      init_dist();
      TextToSpeechWeb = class extends WebPlugin {
        constructor() {
          super();
          this.speechSynthesis = null;
          if ("speechSynthesis" in window) {
            this.speechSynthesis = window.speechSynthesis;
            window.addEventListener("beforeunload", () => {
              this.stop();
            });
          }
        }
        async speak(options) {
          if (!this.speechSynthesis) {
            this.throwUnsupportedError();
          }
          await this.stop();
          const speechSynthesis = this.speechSynthesis;
          const utterance = this.createSpeechSynthesisUtterance(options);
          return new Promise((resolve, reject) => {
            utterance.onend = () => {
              resolve();
            };
            utterance.onerror = (event) => {
              reject(event);
            };
            speechSynthesis.speak(utterance);
          });
        }
        async stop() {
          if (!this.speechSynthesis) {
            this.throwUnsupportedError();
          }
          this.speechSynthesis.cancel();
        }
        async getSupportedLanguages() {
          const voices = this.getSpeechSynthesisVoices();
          const languages = voices.map((voice) => voice.lang);
          const filteredLanguages = languages.filter((v, i, a) => a.indexOf(v) == i);
          return { languages: filteredLanguages };
        }
        async getSupportedVoices() {
          const voices = this.getSpeechSynthesisVoices();
          return { voices };
        }
        async isLanguageSupported(options) {
          const result = await this.getSupportedLanguages();
          const isLanguageSupported = result.languages.includes(options.lang);
          return { supported: isLanguageSupported };
        }
        async openInstall() {
          this.throwUnimplementedError();
        }
        createSpeechSynthesisUtterance(options) {
          const voices = this.getSpeechSynthesisVoices();
          const utterance = new SpeechSynthesisUtterance();
          const { text, lang, rate, pitch, volume, voice } = options;
          if (voice) {
            utterance.voice = voices[voice];
          }
          if (volume) {
            utterance.volume = volume >= 0 && volume <= 1 ? volume : 1;
          }
          if (rate) {
            utterance.rate = rate >= 0.1 && rate <= 10 ? rate : 1;
          }
          if (pitch) {
            utterance.pitch = pitch >= 0 && pitch <= 2 ? pitch : 2;
          }
          if (lang) {
            utterance.lang = lang;
          }
          utterance.text = text;
          return utterance;
        }
        getSpeechSynthesisVoices() {
          if (!this.speechSynthesis) {
            this.throwUnsupportedError();
          }
          if (!this.supportedVoices || this.supportedVoices.length < 1) {
            this.supportedVoices = this.speechSynthesis.getVoices();
          }
          return this.supportedVoices;
        }
        throwUnsupportedError() {
          throw this.unavailable("SpeechSynthesis API not available in this browser.");
        }
        throwUnimplementedError() {
          throw this.unimplemented("Not implemented on web.");
        }
      };
    }
  });

  // src/emissor.js
  var Emissor = class {
    constructor() {
      this._ouvintes = {};
    }
    on(ev, fn) {
      (this._ouvintes[ev] = this._ouvintes[ev] || []).push(fn);
      return this;
    }
    off(ev, fn) {
      this._ouvintes[ev] = (this._ouvintes[ev] || []).filter((f) => f !== fn);
      return this;
    }
    emit(ev, ...args) {
      for (const fn of [...this._ouvintes[ev] || []]) {
        try {
          fn(...args);
        } catch (e) {
          console.error(`[evento ${ev}]`, e);
        }
      }
      return true;
    }
  };

  // src/ditados.js
  var DITADOS = [
    ["\xC1gua mole em pedra dura, tanto bate at\xE9 que", "fura"],
    ["A pressa \xE9 inimiga da", "perfei\xE7\xE3o"],
    ["A uni\xE3o faz a", "for\xE7a"],
    ["A cavalo dado n\xE3o se olham os", "dentes"],
    ["A mentira tem perna", "curta"],
    ["A ocasi\xE3o faz o", "ladr\xE3o"],
    ["A esperan\xE7a \xE9 a \xFAltima que", "morre"],
    ["A voz do povo \xE9 a voz de", "Deus"],
    ["Antes tarde do que", "nunca"],
    ["Antes s\xF3 do que mal", "acompanhado"],
    ["Amigos, amigos, neg\xF3cios \xE0", "parte"],
    ["Aqui se faz, aqui se", "paga"],
    ["Burro velho n\xE3o aprende", "l\xEDnguas"],
    ["C\xE3o que ladra n\xE3o", "morde"],
    ["Casa de ferreiro, espeto de", "pau"],
    ["Cada macaco no seu", "galho"],
    ["Cada cabe\xE7a, uma", "senten\xE7a"],
    ["Com fogo n\xE3o se", "brinca"],
    ["Cachorro mordido de cobra tem medo de", "lingui\xE7a"],
    ["Cuidado com o andor, que o santo \xE9 de", "barro"],
    ["De gr\xE3o em gr\xE3o, a galinha enche o", "papo"],
    ["De boas inten\xE7\xF5es o inferno est\xE1", "cheio"],
    ["Depois da tempestade vem a", "bonan\xE7a"],
    ["Devagar se vai ao", "longe"],
    ["Dinheiro n\xE3o traz", "felicidade"],
    ["Diga-me com quem andas e eu te direi quem", "\xE9s"],
    ["Deus ajuda quem cedo", "madruga"],
    ["Em boca fechada n\xE3o entra", "mosca"],
    ["Em terra de cego, quem tem um olho \xE9", "rei"],
    ["Em casa de enforcado n\xE3o se fala em", "corda"],
    ["Escreveu, n\xE3o leu, o pau", "comeu"],
    ["\xC9 dando que se", "recebe"],
    ["Filho de peixe,", "peixinho"],
    ["Falar \xE9 f\xE1cil, dif\xEDcil \xE9", "fazer"],
    ["Gato escaldado tem medo de \xE1gua", "fria"],
    ["Gosto n\xE3o se", "discute"],
    ["Galinha que acompanha pato morre", "afogada"],
    ["H\xE1 males que v\xEAm para", "bem"],
    ["Infeliz no jogo, feliz no", "amor"],
    ["Juntou a fome com a vontade de", "comer"],
    ["Ladr\xE3o que rouba ladr\xE3o tem cem anos de", "perd\xE3o"],
    ["Longe dos olhos, perto do", "cora\xE7\xE3o"],
    ["Mais vale um p\xE1ssaro na m\xE3o do que dois", "voando"],
    ["Mais vale prevenir do que", "remediar"],
    ["Macaco velho n\xE3o mete a m\xE3o em", "cumbuca"],
    ["Melhor prevenir do que", "remediar"],
    ["Muito ajuda quem n\xE3o", "atrapalha"],
    ["Na vida tudo se", "aprende"],
    ["N\xE3o se faz omelete sem quebrar os", "ovos"],
    ["N\xE3o deixe para amanh\xE3 o que pode fazer", "hoje"],
    ["N\xE3o h\xE1 bem que sempre dure, nem mal que nunca se", "acabe"],
    ["Nem tudo que reluz \xE9", "ouro"],
    ["Nada como um dia ap\xF3s o", "outro"],
    ["O seguro morreu de", "velho"],
    ["O apressado come", "cru"],
    ["O h\xE1bito n\xE3o faz o", "monge"],
    ["O que os olhos n\xE3o veem, o cora\xE7\xE3o n\xE3o", "sente"],
    ["O peixe morre pela", "boca"],
    ["O pior cego \xE9 aquele que n\xE3o quer", "ver"],
    ["O sol nasce para", "todos"],
    ["Onde h\xE1 fuma\xE7a, h\xE1", "fogo"],
    ["Os \xFAltimos ser\xE3o os", "primeiros"],
    ["Para bom entendedor, meia palavra", "basta"],
    ["Pau que nasce torto nunca se", "endireita"],
    ["Pimenta nos olhos dos outros \xE9", "refresco"],
    ["Pela boca morre o", "peixe"],
    ["Pra baixo todo santo", "ajuda"],
    ["Pedra que rola n\xE3o cria", "limo"],
    ["Quem n\xE3o tem c\xE3o ca\xE7a com", "gato"],
    ["Quem com ferro fere, com ferro ser\xE1", "ferido"],
    ["Quem espera sempre", "alcan\xE7a"],
    ["Quem ri por \xFAltimo ri", "melhor"],
    ["Quem tem boca vai a", "Roma"],
    ["Quem v\xEA cara n\xE3o v\xEA", "cora\xE7\xE3o"],
    ["Quem semeia vento colhe", "tempestade"],
    ["Quem cala", "consente"],
    ["Quem procura", "acha"],
    ["Quem n\xE3o arrisca n\xE3o", "petisca"],
    ["Quem n\xE3o chora n\xE3o", "mama"],
    ["Quem tudo quer tudo", "perde"],
    ["Quem conta um conto aumenta um", "ponto"],
    ["Quem planta", "colhe"],
    ["Roupa suja se lava em", "casa"],
    ["Rei morto, rei", "posto"],
    ["Saco vazio n\xE3o para em", "p\xE9"],
    ["Santo de casa n\xE3o faz", "milagre"],
    ["Se correr o bicho pega, se ficar o bicho", "come"],
    ["Sorte no jogo, azar no", "amor"],
    ["Tempo \xE9", "dinheiro"],
    ["Tudo que vai,", "volta"],
    ["Uma andorinha s\xF3 n\xE3o faz", "ver\xE3o"],
    ["Um dia \xE9 da ca\xE7a, o outro \xE9 do", "ca\xE7ador"],
    ["Uma m\xE3o lava a", "outra"],
    ["V\xE3o-se os an\xE9is, ficam os", "dedos"],
    ["Vingan\xE7a \xE9 um prato que se come", "frio"],
    ["Viver \xE9", "aprender"]
  ];

  // src/nomes-ibge.js
  var NOMES_IBGE = "abadia|abadio|abdias|abdiel|abdon|abedias|abel|abelardo|abelina|abelino|abgail|abia|abias|abidias|abigail|abilene|abilio|abimael|abiner|abmael|abne|abner|abraao|abrahao|abrao|abrelino|acacia|acacio|acasio|acassia|acassio|acelina|acelino|acir|acrisio|acsa|ada|adaiane|adaias|adail|adailda|adailde|adaildo|adailma|adailsa|adailson|adailto|adailtom|adailton|adailza|adair|adaiton|adalberto|adalgisa|adalgiza|adalia|adalice|adalicio|adalmir|adalto|adalton|adalva|adam|adamastor|adamo|adamor|adan|adao|adauto|adecio|adeilda|adeilde|adeildes|adeildo|adeilma|adeilsa|adeilsom|adeilson|adeilto|adeilton|adeilza|adeir|adeison|adel|adelaide|adelaine|adelane|adelar|adelcio|adele|adelha|adeli|adelia|adeliane|adelice|adelicia|adelicio|adelina|adeline|adelino|adelio|adelir|adelita|adelma|adelmar|adelmir|adelmo|adelso|adelsom|adelson|adelvan|ademar|ademario|ademi|ademilde|ademildes|ademildo|ademilsom|ademilson|ademilton|ademir|ademiro|adeni|adenice|adenil|adenilda|adenilde|adenildes|adenildo|adenilsa|adenilso|adenilsom|adenilson|adenilto|adenilton|adenilza|adenir|adenise|adenisio|adenize|adenor|aderaldo|aderbal|aderlan|aderson|aderval|adesio|adevair|adeval|adevaldo|adevan|adhemar|adi|adiana|adiel|adielson|adil|adila|adileia|adilene|adiles|adilho|adilia|adilio|adilma|adilon|adilsa|adilso|adilsom|adilson|adilton|adilza|adimar|adimilson|adina|adinael|adinaldo|adinalva|adineia|adinilson|adir|adison|adivaldo|adjair|adjane|adla|adler|adma|admar|admilsom|admilson|admilton|admir|adna|adnaldo|adneia|adnilson|adolar|adolfina|adolfo|adolpho|adonai|adones|adonias|adonis|adrana|adre|adrea|adreia|adresa|adressa|adreza|adria|adriam|adrian|adriana|adriane|adriani|adriano|adriany|adriel|adriela|adriele|adrieli|adrielle|adrielli|adrielly|adrielson|adriely|adriene|adrina|adrine|adrino|adroaldo|adryan|adson|advaldo|aecio|aelcio|aelson|aelton|aercio|aerton|aexandre|affonso|afonco|afonsina|afonso|afra|afranio|agamenon|agapito|agata|agatha|agda|agel|agemiro|agenario|agenildo|agenor|ageu|aghata|agildo|agilson|agimiro|aginaldo|aglair|agmar|agna|agnaldo|agnel|agnelo|agner|agnes|agno|agostinha|agostinho|agostino|agricio|agripina|agripino|agta|agueda|aguida|aguimar|aguinaldo|aguinelo|agustinha|agustinho|agusto|aiala|aiana|aiane|aida|aide|aidil|aila|ailana|ailane|ailda|aildo|ailma|ailson|ailto|ailtom|ailton|ailza|aime|aimee|aine|air|aira|airan|aires|airla|airon|airto|airtom|airton|aisha|aisla|aislan|aiton|ajenor|akemi|akiko|akila|akira|aladia|aladir|alaecio|alaelson|alaercio|alaerte|alaf|alaide|alaides|alailson|alailton|alain|alaine|alair|alais|alaise|alam|alamir|alan|alana|alanda|alanderson|alane|alanes|alani|alanis|alanna|alano|alany|alaor|alarico|alayde|alba|albani|albanita|albaniza|albano|albari|alberes|alberi|alberico|albert|alberta|alberte|albertina|albertino|alberto|albetiza|albina|albino|alcebiades|alcebides|alcemar|alcemir|alcenir|alcenira|alceno|alceu|alci|alciane|alcide|alcides|alcidia|alcidio|alcido|alciene|alcileia|alcileide|alcilene|alcimar|alcimara|alcina|alcinda|alcindo|alcinei|alcineia|alcineide|alcinete|alcino|alcione|alcir|alcira|alcirene|alcivan|alda|aldaberto|aldaci|aldacir|aldair|aldeane|aldeci|aldecir|aldeide|aldeir|aldelina|aldemar|aldemir|aldemira|aldemiro|aldeneide|aldeni|aldenia|aldenice|aldenir|aldenira|aldenise|aldeniza|aldenize|aldenor|aldenora|alderi|alderico|alderina|aldete|aldiceia|aldileia|aldilene|aldimar|aldina|aldinei|aldineia|aldineide|aldinete|aldino|aldir|aldirene|aldo|aldoir|aldori|aleandra|aleandro|alechandre|alecia|alecio|alecsander|alecsandra|alecsandro|alecssandra|alecssandro|alef|alefe|aleff|alefi|aleide|aleilson|aleixo|alejandro|aleksandra|aleksandro|alencar|alene|aleni|alenice|alenilson|alenir|alerandro|alerrandro|alesandra|alesandro|alesio|aleson|alessa|alessadra|alessadro|alessanda|alessander|alessando|alessandra|alessandre|alessandro|alessia|alessio|alesson|alex|alexa|alexadra|alexadre|alexadro|alexande|alexander|alexandra|alexandre|alexandrina|alexandrino|alexandro|alexia|alexis|alexndre|alexon|alexsander|alexsandra|alexsandre|alexsandro|alexson|alexssander|alexssandra|alexssandro|alfeu|alfonso|alfredo|algemiro|algusta|algustinho|algusto|ali|aliana|aliandra|aliane|alica|alice|alici|alicia|aliciane|alicio|alida|aliene|aliete|alif|alife|alifer|alina|aline|alini|alinne|aliny|aliomar|alipio|aliria|alirio|alise|alisom|alison|alissa|alisse|alissom|alisson|alita|alixandre|allan|allana|allef|alline|allison|allisson|allyson|allysson|alma|almeida|almeri|almerinda|almerindo|almerita|alminda|almir|almira|almiro|aloir|aloisio|aloiso|aloizio|alonso|aloysio|alrea|alria|alrilene|alrino|alsira|alta|altair|altamir|altamira|altamiro|altemar|altemir|altevir|altieres|altina|altino|altiva|altivo|aluisio|aluiso|aluizio|aluizo|alvacir|alvair|alvani|alvanir|alvarina|alvarino|alvaro|alverina|alves|alvim|alvimar|alvin|alvina|alvino|alvoro|alxandre|alyne|alyson|alysson|alzemiro|alzeni|alzenir|alzenira|alzerina|alzinete|alzira|alzirene|alziro|amabile|amabili|amada|amadel|amadeu|amadeus|amado|amador|amalia|amalri|amancio|amanda|amandio|amando|amantino|amara|amaral|amaria|amarilda|amarildo|amarilio|amarilis|amarina|amario|amaro|amauri|amaurir|amaury|ambrosina|ambrosio|ambrozina|amelia|amelio|america|americo|amilcar|amilson|amilto|amiltom|amilton|amintas|amir|amiraldo|amon|amos|amparo|ana|anabel|anabela|anacelia|anacleto|anadir|anael|anai|anaide|anailda|anailde|anaildes|anaildo|anailson|anailton|anailza|anair|anaisa|anajara|analdo|analha|anali|analia|analice|analicia|analina|analine|analise|analu|analucia|anamaria|ananda|ananias|anapaula|anastacia|anastacio|anatalia|ancelmo|ander|anderlei|anderso|andersom|anderson|andersson|andeson|andessa|andiara|andra|andrade|andre|andrea|andreane|andreas|andrei|andreia|andreilson|andreina|andrelina|andrelino|andreo|andrer|andres|andresa|andreson|andressa|andresson|andrew|andrews|andrey|andreza|andrezza|andria|andriana|andriano|andriel|andriele|andrieli|andrielle|andrielli|andrielly|andriely|andrigo|andrine|andrio|andrius|andson|ane|anedina|aneli|anelia|anelice|anelina|anelisa|anelise|anelita|anelize|anesia|anesio|anestor|anete|anezia|anezio|angel|angela|angeli|angelia|angelica|angelin|angelina|angeline|angelino|angelita|angelo|angelucia|angra|ani|anibal|anice|aniceto|aniel|aniele|anieli|anielle|anielly|aniely|anilda|anildo|anilson|anilton|anilza|anisia|anisio|anita|anivaldo|anizete|anizia|anizio|anjela|anjelica|anjelina|anjelita|anjelo|anna|anne|annelise|anni|annie|annita|anny|anonio|anorina|anselma|anselmo|ant|antao|antenor|antero|anthony|antinio|antnio|antonela|antonella|antonha|antonho|antoni|antonia|antoniel|antoniele|antonieta|antonii|antoniio|antonilda|antonildo|antonilson|antonina|antoninha|antoninho|antonino|antonio|antono|antony|antunes|anunciada|any|aparecida|aparecido|apareida|aparicida|aparicio|apoliana|apolinario|apolo|apolonia|apolonio|apparecida|aprecida|aprigio|aquila|aquiles|aquilino|aquilis|aquino|arabela|araceli|aracelia|araci|aracy|aramis|arao|araujo|arcangela|arcanja|arcanjo|arcelina|arcelino|arcenio|areta|aretusa|aretuza|argel|argemira|argemiro|argentina|argentino|argeu|ari|ariadina|ariadine|ariadna|ariadne|arialdo|arian|ariana|ariane|ariani|arianne|ariano|ariany|aricia|ariclenes|ariel|ariela|ariele|arieli|arielle|arielly|arielson|arielton|ariely|ariene|ariete|arilda|arildo|arilene|arilma|arilson|arilton|arimateia|arina|arinaldo|arinda|arine|arinete|arino|ariomar|arion|arionaldo|ariosto|ariosvaldo|ariovaldo|arismar|arison|arisson|aristeu|aristide|aristides|ariston|aristoteles|arisvaldo|arivaldo|arlan|arlane|arlei|arleide|arlem|arlen|arlene|arleson|arlete|arley|arli|arlinda|arlindo|arlison|arlisson|arlon|armanda|armando|armas|armelinda|armelindo|armenio|arminda|armindo|arnaldo|arnildo|arno|arnobio|arnold|arnoldo|arnon|arnor|aroldo|aron|aroudo|arquimedes|arsenio|artemio|artemisia|arthu|arthur|artu|artur|arvelino|ary|aryane|asafe|ashley|aslan|assis|assuncao|assunta|asta|asterio|astor|astrid|astrogilda|astrogildo|ataide|ataides|atair|ataliba|atanael|atanasio|atenor|atevaldo|athos|athur|atila|atilio|atonia|atonio|atos|aucides|aucilene|aucione|auda|audilene|audrey|augostinho|augusta|augustinha|augustinho|augustino|augusto|aura|aurea|aurelia|aureliana|aureliano|aurelice|aurelina|aurelino|aurelio|aureni|aurenice|aurenir|aurenita|aureo|auri|auria|auriane|auricelia|auricelio|auriene|aurileide|aurilene|aurimar|aurina|aurinda|aurindo|aurineide|aurinete|aurino|aurio|auristela|aurita|aurizete|auro|aurora|ausira|auta|auxiliadora|auzenir|auzira|avani|avanildo|avanir|avelar|avelina|avelino|averaldo|avila|axel|ayane|ayla|aylla|aylton|ayres|ayrton|aysha|ayslan|azarias|babara|balbina|balbino|balduino|baltazar|barbara|barnabe|bartira|bartolomeu|basilia|basilio|bastiao|batista|batriz|beatiz|beatrice|beatris|beatriz|beatrz|beijamim|beijamin|bejamim|bejamin|bela|belarmina|belarmino|belchior|belina|beliza|belmira|belmiro|beloni|ben|bendito|benedicta|benedicto|benedita|benedito|benetido|beneval|benevaldo|benhur|benice|benicia|benicio|benidito|benigna|benigno|benilda|benilde|benildes|benildo|benilson|benilton|benita|benito|benivaldo|benjamim|benjamin|beno|benoni|benta|bento|benvinda|benvindo|berenice|bergson|bernada|bernadete|bernadina|bernadino|bernado|bernard|bernarda|bernardete|bernardina|bernardino|bernardo|berta|berto|bertoldo|bertolina|bertolino|bertulina|betania|bete|beth|bethania|betina|beto|betriz|bia|biaca|biana|bianca|bianka|bianor|biatriz|bibiana|bibiane|bibiano|bismarck|bismark|bismarque|blandina|blenda|boaventura|bolivar|bonfim|bonifacio|boris|braiam|braian|brain|branca|brandina|brandon|bras|brasil|brasilia|brasilina|brasilino|brasilio|braulina|braulino|braulio|brayan|braz|breda|brena|brenda|brendha|brendo|brendon|brener|brenna|brenner|brenno|breno|brian|brigida|brisa|bruce|bruna|bruniele|brunna|brunno|bruno|bryan|byanca|cacia|caciane|caciano|cacilda|cacildo|cacio|caetana|caetano|caian|caiane|caic|caik|caike|caila|cailaine|cailan|cailane|caina|cainan|caio|caique|caiqui|cairo|caitano|caleb|calebe|caliane|calina|caline|calisto|calita|calixto|calos|camila|camile|camili|camilla|camille|camilli|camilly|camilo|camily|cananda|candice|candida|candido|canuto|carem|caren|carin|carina|carine|carini|carita|carivaldo|carla|carlane|carlas|carleandro|carleane|carlene|carliana|carliane|carliene|carlina|carlinda|carlindo|carline|carlinho|carlinhos|carlis|carlison|carlita|carlito|carlitos|carlo|carlos|carlota|carls|carlucia|carlucio|carme|carmela|carmelia|carmelina|carmelinda|carmelindo|carmelino|carmelio|carmelita|carmelito|carmelo|carmelucia|carmem|carmen|carmina|carminda|carmindo|carminha|carmino|carmita|carmo|carmosa|carmosina|carmozina|carol|carolaine|carolane|carolayne|carolina|caroline|carolini|caroliny|carolline|carolyne|caros|casandra|casemiro|casia|casiane|casiano|casilda|casimiro|casio|cassandra|cassemiro|cassia|cassiana|cassiane|cassiano|cassiele|cassilda|cassimira|cassimiro|cassio|cassius|castorina|casturina|catarina|catarine|catarino|caterine|catharina|catherine|catia|catiana|catiane|catiele|catieli|catiucia|catrine|caua|cauam|cauan|cauana|cauane|cauani|cauany|caue|caun|cayo|cebastiao|ceci|cecilha|cecilia|cecilio|cecy|ceila|celeida|celeide|celena|celene|celeste|celestina|celestino|celha|celi|celia|celiana|celiane|celice|celidalva|celimar|celina|celine|celino|celio|celiomar|celita|celito|celma|celmo|celsa|celso|celson|celuta|cely|ceni|cenilda|cenir|cenira|ceres|cergio|cerli|cesa|cesar|cesaria|cesarina|cesario|ceverina|ceverino|cezar|cezarina|cezario|chagas|chaiane|chaiene|chales|charle|charlene|charles|charliane|charline|charlison|chayane|cheila|chiara|chico|chirle|chirlei|chirlene|chirley|chistian|christian|christiane|christiano|christina|christine|christofer|christopher|chrystian|ciane|cibele|cibeli|cibelle|cibelly|cibely|cicera|cicero|cicilia|cid|cida|cidalia|cidia|cidiane|cidinei|cidineia|cidnei|cidney|cilas|cilda|cileia|cileide|cilene|cilmara|cilso|cimara|cimone|cinara|cindi|cindy|cineide|cinesio|cinira|cinthia|cinthya|cintia|cintya|cipriano|cira|circe|cirene|ciria|cirila|cirilo|cirineu|cirio|cirlane|cirlei|cirleia|cirleide|cirlene|cirley|ciro|cirso|cisera|cisero|cissa|citia|civaldo|claci|clademir|cladia|cladinei|cladio|clailton|clair|claire|clairton|claiton|claldemir|claldio|clara|clarete|clari|clariana|clariane|clarica|clarice|clarina|clarinda|clarindo|clarisa|clarise|clarismundo|clarissa|clarisse|clarita|claro|clauber|claucia|claucio|claudeane|claudeci|claudecir|claudeir|claudemar|claudemi|claudemilson|claudemir|claudemira|claudemiro|claudene|claudenia|claudenice|claudenilson|claudenir|claudenise|claudenor|claudete|claudeti|claudevan|claudi|claudia|claudiana|claudiane|claudiano|claudice|claudiceia|claudiele|claudiene|claudileia|claudilene|claudimar|claudimara|claudimir|claudimiro|claudina|claudine|claudinea|claudinei|claudineia|claudineide|claudinete|claudiney|claudino|claudinor|claudio|claudiomar|claudiomir|claudiomiro|claudionei|claudionice|claudionir|claudionor|claudionora|claudir|claudirene|claudison|claudivan|claudivania|claudnei|claudomir|claudomiro|claus|clayton|clea|cleane|clebe|cleber|clebersom|cleberson|cleberton|clebeson|clebia|clebio|clebison|clebson|cleci|clecia|cleciane|clecio|cleder|clederson|cledi|clediane|cledina|cledison|cledja|cledson|clei|cleia|cleiane|cleibe|cleiber|cleibson|cleice|cleiciane|cleide|cleideane|cleidemar|cleides|cleidi|cleidiana|cleidiane|cleidilene|cleidimar|cleidimara|cleidineia|cleidiomar|cleidison|cleidson|cleilson|cleilton|cleimar|cleire|cleise|cleisiane|cleisom|cleison|cleisson|cleitiane|cleito|cleitom|cleiton|clelia|clelio|clemair|clemencia|clemente|clementina|clementino|clemerson|clemilda|clemilde|clemildo|clemilson|clemilton|cleni|clenia|clenice|clenilda|clenilde|clenildo|clenilson|clenilton|clenio|clenir|cleo|cleodete|cleomar|cleomara|cleomir|cleonaldo|cleone|cleoneide|cleones|cleoni|cleonice|cleonici|cleonilda|cleonilde|cleonildo|cleonilson|cleonir|cleonise|cleri|cleria|clerio|cleriston|clesia|clesiane|clesio|clessia|clessio|cleto|cleton|cleuber|cleuda|cleude|cleudes|cleudiane|cleudilene|cleudimar|cleudo|cleuma|cleumar|cleunice|cleusa|cleuson|cleuton|cleuza|clever|cleversom|cleverson|cleverton|clevia|clevis|clevison|cleyde|cleyson|cleyton|clezia|clezio|clicia|cliciane|clidenor|clivia|clodoaldo|clodomir|clodomiro|clotilde|clotildes|cloves|clovis|cludia|cludio|coceicao|conceicao|conceisao|conrado|conrrado|conseicao|constancia|constancio|constantina|constantino|consuelo|cora|coraci|cordelia|corina|cornelia|cornelio|coroline|cosma|cosme|cosmi|cosmira|cosmo|costantino|creide|cremilda|cremildo|cremilson|crenilda|creonice|creunice|creusa|creuza|cris|crisiane|crislaine|crislan|crislane|crislayne|crislei|crisleide|crislene|crisley|crispim|crispin|crispina|crispiniana|crispiniano|cristal|cristane|cristano|cristhian|cristhiane|cristiam|cristian|cristiana|cristiane|cristiani|cristiano|cristiele|cristielen|cristieli|cristiene|cristina|cristine|cristini|cristino|cristna|cristofer|cristopher|cristovam|cristovan|cristovao|critian|critiane|critiano|critina|custodia|custodio|cynara|cynthia|cyntia|cyro|da|daci|dacilene|dacio|dafine|dafini|dafne|dafni|dafny|dagma|dagmar|dagoberto|daguimar|daian|daiana|daiane|daiani|daianne|daiany|daiara|daiele|daiene|daila|dailane|dailson|dailton|daina|dainara|daine|dair|daira|daisa|daise|daison|daisy|daivid|daivison|dalberto|dalci|dalete|dalgisa|dalia|daliana|daliane|dalila|dalina|daline|dalira|dalison|dalma|dalmir|dalmira|dalmiro|dalmo|dalto|dalton|daltro|dalva|dalvaci|dalvan|dalvana|dalvani|dalvanir|dalvanira|dalvina|dalvino|dalvo|dalzira|dalziza|damares|damaris|damasio|damazio|damiana|damiane|damiao|daminhao|damires|dan|dandara|danel|dangelo|dani|dania|daniana|daniane|daniel|daniela|daniele|danieli|daniella|danielle|danielli|danielly|danielson|daniely|danil|danila|danile|danille|danillo|danilo|danilson|danrlei|danrley|dante|danton|danubia|danubio|danusa|danusia|danuza|danuzia|danyelle|dara|darci|darcila|darcilene|darcilia|darcio|darcy|dari|daria|dariana|dariane|daril|darilene|dario|darla|darlam|darlan|darlane|darlei|darlen|darlene|darlete|darley|darli|darliane|darliene|darlison|darlisson|darlon|darly|das|dasdores|daura|dauri|davd|davi|david|davide|davidson|davila|davilson|davina|davino|davir|davis|davison|davisson|davson|davy|davyd|dayana|dayane|dayani|dayanne|dayara|dayene|dayna|dayne|dayse|dayvid|dayvison|de|dea|dean|deane|debora|deborah|decio|deia|deibson|deidiane|deila|deilane|deilson|deilton|deise|deiseane|deisi|deisiane|deisiele|deison|deisy|deivd|deivde|deived|deiverson|deives|deiviane|deivid|deivide|deividi|deivis|deivisom|deivison|deivisson|deivson|deize|deiziane|dejaci|dejacir|dejair|dejalma|dejane|dejanir|dejanira|delaide|delaine|delair|delane|delano|delba|delci|delcia|delcides|delcimar|delcina|delcio|delcir|deleon|delfina|delfino|deli|delia|deliane|delice|delicia|delina|delio|delma|delmar|delminda|delmir|delmira|delmiro|delmo|delsa|delso|delson|delton|delurdes|delva|delvair|delvan|delvina|delvino|delza|delzuita|demerson|demerval|demetrio|demetrios|demetrius|demilson|demir|demison|demostenes|denair|dener|denerval|denes|deneval|deni|denia|denice|denifer|denilce|denilda|denilde|denildo|denilsa|denilse|denilso|denilsom|denilson|denilton|denilza|denio|denir|denis|denisa|denise|denisia|denisio|denison|denisson|denisvaldo|denival|denivaldo|deniz|denize|denner|dennis|dennys|denys|deocleciano|deoclecio|deoclides|deodato|deodoro|deolinda|deolindo|deomar|deonice|deonilda|deonisio|deosdete|deraldo|derci|dercilia|dercilio|dercio|derek|deric|derick|derik|derique|derisvaldo|derivaldo|derivan|derlan|derlane|derlei|derli|derly|dermeval|dermival|derneval|dernival|dernivaldo|derval|desiane|desio|desire|desiree|desirre|deulinda|deusa|deusalina|deusamar|deusanira|deusarina|deusdete|deuselina|deuseni|deusenir|deusiane|deusilene|deusimar|deusina|deusirene|deusivan|deusmar|deusuita|deuza|deuzarina|deuzelina|deuzenir|deuziane|deuzilene|deuzimar|deuzina|deuzirene|deuzuita|devair|devaldo|devani|devanil|devanildo|devanir|deverson|devid|devide|devison|deyse|deysiane|deyvid|deyvison|deyvson|dhemerson|dhenifer|dhiego|dhonata|dhonatan|dhone|diago|diamantina|diamantino|dian|diana|diandra|diane|diassis|dieferson|diego|dieison|diele|dieli|dielson|diemerson|diene|dienefer|dienifer|diessica|dijalma|dijanira|dila|dilamar|dilan|dilce|dilceia|dilceu|dilcilene|dilcineia|dileia|dilene|dilermando|dileta|dileusa|dileuza|dilma|dilmar|dilmara|dilnei|dilsa|dilse|dilso|dilsom|dilson|dilton|dilva|dilza|dimas|dimitri|dina|dinael|dinah|dinair|dinaldo|dinalva|dinamar|dinamara|dinar|dinara|dinarte|dinei|dineia|dinis|diniz|dino|dinora|dinorah|dioclecio|diogenes|diogines|diogo|dioleno|diolina|diolinda|diolino|diomar|diomara|diomedes|dion|dionara|dionata|dionatam|dionatan|dionatas|dionathan|dione|dionei|dioneia|dioneide|diones|dionete|dioni|dionice|dionisia|dionisio|dionizia|dionizio|diorgenes|diovana|diovane|diovani|dirce|dirceia|dircel|dircelia|dirceu|dirci|dircilene|dirlei|dirlene|dirley|dirson|diuli|diulia|diva|divair|divaldo|divaneide|divanete|divani|divania|divanilda|divanildo|divanir|divina|divino|divo|divonete|djailson|djair|djalma|djane|djanira|djavan|djenifer|djonatan|djulia|dogival|doglas|dolglas|dolores|domenica|domenico|domiciano|domicio|domigas|domigos|dominga|domingas|domingo|domingos|domingues|dominique|domitila|dona|donaldo|donaria|donata|donatila|donato|donisete|donizete|donizeti|donizetti|dora|doraci|doracir|doracy|doralice|doralina|doralise|dorca|dorcas|dorcelina|dores|dorgival|dorian|doriana|doriane|doriedson|doriel|dorilda|dorilde|dorilene|dorinha|doris|dorisvaldo|dorival|dorivaldo|dorivan|dorli|doroteia|doroti|dorval|dorvalina|dorvalino|dorvina|dos|dougas|dougla|douglas|dougras|doulas|dourival|driele|drieli|drielle|drielly|driely|duan|duane|duarte|duce|ducelina|ducileia|ducilene|ducineia|duglas|duilio|dulce|dulcelina|dulceneia|dulci|dulcileia|dulcilene|dulcimar|dulcinea|dulcineia|dulcineide|dulcinete|durval|durvalina|durvalino|duval|duvalina|dyego|ebenezer|eber|eberson|ebert|eberte|eberti|eberton|ebson|ecilda|ecilia|ecilio|ecio|eclair|ector|ed|eda|edberto|edcarla|edcarlos|edcleia|edcleide|ede|edegar|edeildo|edeilson|edeilton|edelcio|edelson|edelvan|edelzuita|edem|edemar|edemilson|edemir|eden|edenia|edenice|edenilda|edenilde|edenildo|edenilso|edenilson|edenilton|edenilza|edenir|edenise|eder|ederaldo|edersom|ederson|ederval|edes|edesia|edesio|edeson|edeval|edevaldo|edezio|edgar|edgard|edi|ediana|ediane|ediberto|edicarlos|ediclei|edicleia|edicleide|ediel|ediele|edielma|edielson|ediene|edigar|edijane|edil|edila|edilaine|edilamar|edilane|edilania|edilberto|edilce|edilei|edileia|edileide|edilelza|edilena|edilene|edileni|edileno|edileusa|edileuza|edilia|edilio|edilma|edilmar|edilon|edilsa|edilso|edilsom|edilson|edilton|edilucia|edilva|edilza|edima|edimar|edimara|edimaria|edimario|edimeia|edimilso|edimilsom|edimilson|edimilton|edimir|edimison|edimundo|edina|edinael|edinair|edinalda|edinaldo|edinalva|edinamar|edinan|edinar|edinara|edinardo|edine|edinea|edinei|edineia|edineide|edinelia|edinelma|edinelsa|edinelson|edinelza|edinete|edineusa|edineuza|ediney|edinho|edinice|edinilson|edinilton|edinilza|edino|edinolia|edio|ediomar|edione|edipo|edir|edirlei|edirlene|edis|edisio|edisom|edison|edisson|edite|edith|edithe|editi|ediva|edival|edivalda|edivaldo|edivam|edivan|edivana|edivanda|edivando|edivandro|edivane|edivani|edivania|edivanildo|edivanilson|edivanio|edivar|edivilson|edivino|edizio|edja|edjalma|edjan|edjane|edjanio|edla|edlaine|edlane|edlania|edleia|edleide|edlene|edleusa|edleuza|edlson|edma|edmar|edmara|edmarcio|edmario|edmea|edmeia|edmilso|edmilsom|edmilson|edmilton|edmir|edmison|edmo|edmundo|edmur|edna|ednalda|ednaldo|ednalva|ednamar|ednan|ednar|ednara|ednardo|ednea|ednei|edneia|edneide|ednelson|ednelza|ednete|edneusa|edneuza|edney|ednildo|ednilson|ednilton|ednilza|edno|ednolia|edpo|edriana|edriane|edsom|edson|edu|eduado|eduard|eduarda|eduardo|edurdo|edval|edvalda|edvaldo|edvam|edvan|edvanda|edvando|edvandro|edvane|edvani|edvania|edvanildo|edvanilson|edvanio|edvar|edvilson|edvino|edvirges|edward|edwiges|edwilson|edwin|edwirges|edy|efigenia|efigenio|efraim|efrain|egberto|egidia|egidio|egildo|egle|egmar|egnaldo|egon|eguinaldo|eide|eider|eiko|eitor|eladio|elaide|elaina|elaine|elaini|elair|elan|elana|elandia|elane|elani|elania|elanio|elano|elayne|elba|elber|elbert|elbio|elca|elci|elcia|elciane|elcilene|elcimar|elcio|elcione|elclides|elcy|elda|elder|eldes|eldo|eldon|eleandra|eleandro|eleane|eleci|eledir|eleide|eleilson|eleine|elem|elemar|elen|elena|elenaldo|elenara|elene|eleneide|eleni|elenice|elenici|elenilce|elenilda|elenilde|elenildes|elenildo|elenilsa|elenilson|elenilton|elenilza|elenir|elenira|elenise|elenita|elenize|eleno|eleny|eleomar|eleonice|eleonor|eleonora|elesandra|elesbao|elessandra|elessandro|eleticia|eleusa|eleuza|elfrida|elga|elgenio|elho|eli|elia|eliab|eliabe|elialdo|eliamar|eliamara|elian|eliana|elianai|eliandra|eliandro|eliane|eliangela|eliani|eliano|eliaquim|eliara|eliardo|elias|eliberto|elica|elicarlos|elice|elicia|eliciane|elicio|elida|elide|elidia|elidiana|elidiane|elidio|eliede|eliedson|eliege|elieide|eliel|elielda|elielma|elielson|elielton|elielza|elienai|eliene|elieni|elieser|eliesio|eliete|elieti|elieu|elieuda|elieuza|elieze|eliezer|eliezio|elifas|elijane|elilde|elilson|elimar|elimara|elina|elinalda|elinaldo|elinalva|eline|elineia|elineide|elinelson|elinete|elineuza|elino|elinton|elio|eliomar|eliomara|elionai|elionaldo|elione|elioneide|elionete|elis|elisa|elisabet|elisabete|elisabeth|elisabethe|elisabeti|elisagela|elisama|elisamar|elisamara|elisana|elisandra|elisandro|elisane|elisanela|elisangela|elisania|elise|elisel|eliseo|elisete|eliseu|elisia|elisiana|elisiane|elisiario|elisio|elismar|elismara|elison|elissa|elissandra|elissandro|elisson|elisvaldo|elisvan|elisvania|elita|elitania|elite|elito|eliton|eliude|elivaldo|elivan|elivanda|elivane|elivania|elivelto|elivelton|eliz|eliza|elizabet|elizabete|elizabeth|elizabethe|elizabethi|elizabeti|elizagela|elizaldo|elizama|elizamar|elizana|elizandra|elizandro|elizane|elizangela|elizania|elize|elizel|elizena|elizene|elizer|elizete|elizeth|elizeti|elizeu|elizia|eliziana|eliziane|eliziario|elizio|elke|ellem|ellen|elly|elma|elmar|elmir|elmira|elmiro|elmo|elnice|eloa|eloah|eloana|eloane|eloar|eloi|eloide|eloides|eloina|eloir|eloisa|eloise|eloisio|eloiza|eloize|elon|eloni|eloy|elpidio|elsa|elsi|elsio|elso|elsom|elson|elto|eltom|elton|eluana|eluiza|elva|elvecio|elves|elvia|elvina|elvino|elvio|elvira|elvis|ely|elza|elzebio|elzeni|elzenir|elzi|elziane|elzilene|elzimar|elzio|elzir|elzira|elzita|elzo|ema|emanoel|emanoela|emanoele|emanoeli|emanuel|emanuela|emanuele|emanueli|emanuella|emanuelle|emanuelli|emanuelly|emanuely|emeli|emelin|emelly|emely|emersom|emerson|emersson|emeson|emi|emidia|emidio|emiko|emilaine|emilce|emile|emilene|emili|emilia|emiliana|emiliane|emiliano|emilie|emilin|emilio|emille|emilli|emilly|emilson|emilton|emily|emilyn|emir|emival|emivaldo|emma|emmanuel|emmily|emyle|emyli|emylle|emylli|emylly|emyly|ena|enaldo|enaura|encarnacao|enderson|endrew|endrio|eneas|enedina|enedino|enedir|eneias|eneida|eneide|enerson|enes|enesio|enestina|enezio|eni|enia|enice|enide|enilda|enilde|enildo|enilson|enilton|enilza|enio|enir|enis|enivaldo|eno|enoc|enock|enok|enoque|enos|enri|enrico|enrique|enrrique|enso|eny|enzo|eonice|epaminondas|epifania|epifanio|epitacio|eponina|eraci|eraldo|erandir|erani|erasmo|erci|ercilia|ercilio|ercio|erculano|ercules|eremita|ereni|erenice|erenilda|erenilde|erenildo|erenilson|erenilton|erenita|eri|erialdo|eriane|eribaldo|eriberto|eric|erica|erich|erick|ericka|ericke|erickson|ericles|erico|ericson|erida|eridan|eriel|erielson|erielton|erik|erika|erike|eriki|erikson|erilane|erilda|erildo|erilene|erilson|erimar|erinalda|erinaldo|erinalva|erineia|erineide|erinete|erineu|erique|eriqui|erismar|erisnaldo|erison|erisson|eriston|erisvaldo|erisvan|erisvania|eriton|erival|erivalda|erivaldo|erivam|erivan|erivanda|erivando|erivania|erivanio|erivelto|erivelton|erivonaldo|erlaine|erlan|erlandia|erlandio|erlando|erlane|erlania|erlei|erlene|erli|erlon|erly|ermano|ermelina|ermelinda|ermelindo|ermenegildo|ermerson|ermes|ermeson|ermina|erminda|ermindo|erminia|erminio|ermino|ermita|erna|ernaldo|ernanda|ernande|ernandes|ernando|ernane|ernanes|ernani|ernesta|ernestina|ernestino|ernesto|erni|ernildo|erno|eron|eronaldo|erondi|erondina|eroni|eronice|eronides|eronilda|eronilde|eronildes|eronildo|eronilson|eronita|eros|erotides|erotilde|erotildes|erson|erton|erundina|erverton|erveton|ervino|esau|escolastica|esdra|esdras|esequias|esequiel|esio|eslaine|eslei|esley|esmael|esmenia|esmeralda|esmeraldina|esmeraldo|esmerina|esmerinda|espedita|espedito|esperanca|esrael|estacio|estafane|estafani|estanislau|este|estefane|estefani|estefania|estefanie|estefanio|estefanny|estefano|estefany|estela|estelina|estelita|estella|estenio|estephane|estephani|estephanie|estephany|ester|esterfane|estevam|estevan|estevao|estevo|esthefane|esthefani|esthefany|esther|etelvina|etelvino|eteuvina|etevaldo|etiane|etiene|euci|eucilene|euclides|euda|euder|eudes|eudete|eudilene|eudis|eudo|eudocia|eufrasia|eufrasio|eufrazio|eugenia|eugenio|eula|eulalia|eulalio|euler|eulina|euller|eunice|eunici|eupidio|eurico|eurides|euridice|eurilene|euripa|euripedes|euripes|euripides|eusa|eusebio|eustaquio|eutalia|euvaldo|euvira|euza|euzebia|euzebio|euzeni|euzenir|euzi|euziane|euzilene|euzimar|euzira|euzita|eva|evair|evalda|evaldo|evan|evanda|evander|evanderson|evandir|evando|evandra|evandro|evane|evaneide|evanete|evangelina|evangelista|evangivaldo|evani|evania|evanice|evanilda|evanilde|evanildes|evanildo|evanilson|evanilton|evanilza|evanio|evanir|evanira|evanise|evany|evarista|evaristo|evelem|evelen|eveli|evelim|evelin|evelina|eveline|evelise|evelize|evellin|evelly|evellyn|evely|evelym|evelyn|everalda|everaldo|everardo|eversom|everson|everto|evertom|everton|evila|evilane|evilasio|evilazio|evile|evilen|evilene|evili|evilim|evilin|evilly|evillyn|evily|evilyn|ewerson|ewerton|expedita|expedito|eyshila|ezaquiel|ezequel|ezequias|ezequiel|ezidio|eziel|ezilda|ezio|eziquiel|fabia|fabian|fabiana|fabiane|fabiani|fabiano|fabiele|fabieli|fabiene|fabio|fabiola|fabiula|fabricia|fabriciano|fabricio|fabrina|fabrine|fabrizia|fabrizio|fagna|fagne|fagner|fagno|fancisca|fancisco|fani|fanny|fany|faricio|farlei|farley|fatima|fatma|fausta|faustina|faustino|fausto|fca|fco|federico|felicia|feliciana|feliciano|felicidade|felicio|felinto|felipa|felipe|feliphe|felipi|felippe|felisbela|felisberto|felismina|felix|felizardo|fellipe|felomena|felpe|fenanda|fenando|ferdinando|fermina|fermino|fernada|fernado|fernanda|fernandes|fernandina|fernando|fiama|fidel|fidelcina|fidelcino|fidelina|fidelis|filemon|filha|filho|filipe|filipi|fillipe|filomena|filomeno|fioravante|firmina|firmino|firmo|flademir|fladimir|flamarion|flauzina|flavia|flaviana|flaviane|flaviano|flavio|flor|flora|floraci|florenca|florencia|florencio|florenco|florentina|florentino|flori|floriana|floriano|florinda|florindo|floripes|florisa|florisbela|florisval|florisvaldo|florita|florival|florivaldo|floriza|fortunata|fortunato|frabricio|fraciele|fracinete|fracisca|fracisco|franca|france|franceildo|franceli|francelina|francelino|francenildo|francesca|francesco|franci|franciana|franciane|franciano|franciara|francica|francicleia|francicleide|francico|francidalva|franciel|franciela|francieldo|franciele|francielen|francieli|francielio|francielle|francielli|francielly|francielma|francielton|franciely|franciene|francilaine|francilane|francilda|francildo|francile|francileia|francileide|francilene|francileuda|francilina|francilino|francilio|francimar|francimara|francimaria|francimario|francimeire|francina|francinalda|francinaldo|francinalva|francinara|francine|francinei|francineia|francineide|francinete|francineuda|franciney|francini|francinilda|francinildo|francino|francione|francis|francisa|francisc|francisca|francisci|francisco|francisdalva|francislaine|francislei|francislene|francismar|francismara|francisnei|franciso|francival|francivaldo|francivan|francivania|franck|franclin|franco|francois|francsca|francsco|franisca|franisco|frank|frankilin|franklim|franklin|franque|franscica|franscico|franscisca|franscisco|fransico|fransisca|fransisco|franz|frascisco|fravia|fravio|fred|frede|frederico|fredison|fredolino|fredson|frida|frncisca|frncisco|fulvio|fumiko|gabi|gabiel|gabrel|gabrie|gabriel|gabriela|gabriele|gabrieli|gabriella|gabrielle|gabrielli|gabrielly|gabriely|gabril|gabrila|gabrile|gabryel|galdencio|galdina|galdino|galileu|gamaliel|garcia|gardenia|gariel|gariela|gaspar|gasparina|gasparino|gastao|geam|gean|geana|geanderson|geandra|geandro|geane|geani|geanne|geci|geciane|gecica|gecilda|gecilene|gecina|gecivaldo|gedalva|gedeao|gedeon|gederson|gediel|gedilson|gedson|gefersom|geferson|gefeson|gefferson|geice|geiciane|geiciele|geila|geilda|geilsa|geilson|geilton|geilza|geisa|geise|geiseane|geisi|geisiane|geisiele|geisilane|geisla|geison|geisse|geissiane|geisy|geiza|geize|geiziane|gelci|geliane|gelma|gelsa|gelsi|gelso|gelsom|gelson|gelza|gema|gemerson|gemima|genaina|genaldo|genario|genaro|geneci|geneilson|generino|generosa|generoso|genes|genesi|genesia|genesio|genesis|genessi|genezio|geni|genice|geniel|genifer|genilce|genilda|genilde|genildo|genilsa|genilso|genilsom|genilson|genilton|genilza|genir|genira|genis|genison|genisson|genita|genival|genivalda|genivaldo|genivan|genoveva|gentil|genuino|geny|geoge|geomar|george|georges|georgete|georgia|georgina|georje|geova|geovan|geovana|geovane|geovani|geovania|geovanio|geovanna|geovanne|geovanni|geovano|geovany|geraci|geracina|gerado|geralda|geraldina|geraldino|geraldo|gerarda|gerardo|gerci|gerciane|gercina|gercino|gerda|geremias|gerferson|gerfeson|gerinaldo|gerivaldo|gerlaine|gerlan|gerlandia|gerlane|gerlani|gerlania|gerlene|gerliane|germana|germano|germina|germino|geroncio|geronima|geronimo|gerri|gerry|gersica|gersina|gersino|gerso|gersom|gerson|gersonita|gertrudes|gerusa|geruza|gervasio|gervazio|gesi|gesiane|gesica|gesiel|gesiele|gesilda|gesilene|gesio|gesivaldo|geslaine|geson|gesse|gessi|gessiane|gessica|gessika|gessilene|gessina|gessivaldo|gessy|getulio|geusa|gevaldo|gevanildo|geverson|geysa|geyse|geziel|ghilherme|giacomo|gian|giana|giancarlo|giane|giani|giberto|gibson|gicelda|gicele|gicelia|gicelma|gidalva|gideao|gidelson|gideon|gideone|gil|gilbert|gilberta|gilberto|gilbeto|gilca|gilce|gilceia|gilcelia|gilcelio|gilciane|gilcilene|gilcimar|gilcimara|gilda|gildasio|gildazio|gildean|gildeane|gildeci|gildemar|gildene|gildenor|gildeon|gilderlan|gildete|gildevan|gildo|gildomar|gildson|gilene|gileno|gilerto|gilherme|giliane|giliard|giliarde|giliardi|gilka|gilliard|gilma|gilmar|gilmara|gilmaria|gilmario|gilnei|gilsa|gilse|gilsilene|gilsimar|gilso|gilsom|gilsomar|gilson|gilton|gilva|gilvaldo|gilvam|gilvan|gilvana|gilvanda|gilvando|gilvandro|gilvane|gilvanei|gilvaneide|gilvanete|gilvani|gilvania|gilvanice|gilvanildo|gilvanio|gilvano|gilza|gina|ginaldo|ginalva|gino|giomar|giordana|giordano|giorgia|giorgio|giovan|giovana|giovane|giovani|giovania|giovanna|giovanne|giovanni|girlaine|girlan|girlandia|girlane|girlei|girleide|girlene|girliane|gisela|giselda|gisele|giseli|giselia|giselle|giselli|giselly|giselma|gisely|gisiane|gislaine|gislane|gislayne|gislei|gisleide|gisleine|gislene|gissele|giuberto|giulia|giuliana|giuliane|giuliano|giullia|giumar|giuseppe|giuvan|givalda|givaldo|givaneide|givanete|givanilda|givanildo|givanilson|gizelda|gizele|gizeli|gizelia|gizelle|glaci|glacia|glaciane|glaciele|glacy|glades|gladimir|gladis|gladson|gladston|gladstone|gladys|glauber|glauce|glauci|glaucia|glauciana|glauciane|glauciele|glauciene|glaucilene|glaucio|glauco|glaydson|gleber|glebson|gleci|glecia|gleciane|gledison|gledson|gleibson|gleica|gleice|gleici|gleiciana|gleiciane|gleiciano|gleiciele|gleiciene|gleicilene|gleicy|gleide|gleidiane|gleidison|gleidson|gleise|gleisiane|gleisom|gleison|gleisse|gleisson|gleiton|glenda|glenia|glenio|gleyce|gleyciane|gleydson|gleyson|glicerio|glicia|gloria|glorinha|godofredo|gomercindo|gomes|goncala|goncalina|goncalo|goncalves|gonsala|gonsalo|gonzaga|gorete|goreti|gorge|gostavo|grabiel|grabiela|grabriel|grabriela|grabriele|graca|grace|graci|gracia|graciana|graciane|graciano|graciela|graciele|gracieli|gracielle|graciely|graciema|graciene|graciete|gracilda|gracileide|gracilene|graciliano|gracimar|gracinda|gracineide|gracinete|graciosa|gracy|grasiela|grasiele|grasieli|grasielle|graziane|graziela|graziele|grazieli|graziella|grazielle|grazielli|grazielly|graziely|grecia|gregori|gregoria|gregorio|gregory|greice|greici|greiciane|greiciele|greicy|greise|greison|greyce|grigorio|grimaldo|guacira|guadalupe|gualter|guaraci|guelherme|guerino|guido|guiherme|guilerme|guilermina|guilheme|guilherme|guilhermi|guilhermina|guilhermino|guilhrme|guilia|guiomar|gulherme|gumercindo|gumercino|gustao|gustavo|gutemberg|gutembergue|gutenberg|gutenbergue|gutierre|guto|hadassa|hagata|haide|hailton|halana|haline|halison|halisson|hamiltom|hamilton|hana|handerson|haniel|hanna|hannah|hans|harley|haroldo|harrison|harry|hartur|haydee|hebe|heber|heberson|hebert|heberte|heberth|heberton|hector|heder|hedi|heide|heider|heidi|heinz|heitor|helaine|helane|helber|helbert|helcio|helda|helder|helem|helen|helena|helene|heleni|helenice|helenilda|helenildo|helenir|helenita|heleno|helga|heli|helia|heliana|heliane|helida|heliene|helinton|helio|heliomar|helison|heliton|hellem|hellen|helma|helmut|helmuth|heloa|heloina|heloisa|heloise|heloiza|helson|helton|helvecio|helvio|hemerson|hemili|hemilly|hemily|henderson|henio|henri|henrico|henrigue|henrique|henriqueta|henrrique|henry|henzo|heraldo|herbert|herbet|hercilia|hercilio|herculano|hercules|herculis|heriberto|heric|herica|herick|herik|herika|herinque|herique|herison|herivelton|herlon|herman|hermano|hermelinda|hermenegildo|hermes|hermeson|herminia|herminio|hermogenes|hernandes|hernando|hernane|hernani|heron|herondina|herrique|herta|herval|hevelin|hevelyn|heverton|hiago|hian|hideo|higino|higo|higor|hilari|hilaria|hilario|hilary|hilda|hildebrando|hildegard|hildete|hildo|hillary|hilma|hilson|hilton|hiolanda|hipolito|hiran|hiroko|hiroshi|hitalo|holanda|homero|honorata|honorato|honoria|honorina|honorio|horacio|horlando|hortencia|hortencio|hosana|hozana|huan|huberto|hudison|hudson|hugo|hulda|humberto|hunberto|hyago|hyan|hygor|iago|iam|iamara|ian|iana|ianara|ianca|iandra|iane|iani|ianka|iara|iarla|iarlei|iarley|iasmi|iasmim|iasmin|iasmym|iasmyn|ibraim|ibson|icaro|icleia|ida|idaiane|idair|idalecio|idalia|idalice|idalicio|idalina|idalino|ide|idelbrando|idelfonso|idelma|idelmar|idelson|idelvan|idemar|idenilson|idenir|ideraldo|idete|idevaldo|ieda|iedo|iego|igino|ignacio|ignes|ignez|igo|igor|igrid|ikaro|ila|ilaine|ilan|ilana|ilane|ilaria|ilario|ilca|ilce|ilda|ildebrando|ildefonso|ildemar|ildene|ildete|ildeu|ildo|ildomar|ilene|ilga|iliana|iliane|ilidia|ilidio|ilka|ilma|ilmar|ilmara|ilmo|ilo|ilone|iloni|ilsa|ilse|ilso|ilsom|ilson|ilto|iltom|ilton|ilva|ilvo|ilza|ilze|ilzete|imaculada|ina|inacia|inacio|inae|inaia|inaiara|inajara|inalda|inaldo|inara|indaia|indiamara|indiana|indianara|indiara|indira|ineide|ineis|ines|inez|inglid|ingo|ingred|ingrede|ingredi|ingredy|ingrid|ingride|ingridi|ingridy|ingrind|ingryd|inocencia|inocencio|iodete|iohana|iolanda|iolando|iole|iolene|iolete|iomar|iona|ionaldo|ionara|ione|ioneide|ionete|ioni|ionice|iorana|iorrana|ira|iracelia|iracema|iraci|iracilda|iracildo|iracir|iracy|irael|irai|iraide|iraides|irailda|irailde|iraildes|iraildo|irailson|irailton|iraja|iraldo|iram|iramaia|iramar|iran|irandi|irandir|iraneide|iranete|irani|iranice|iranilda|iranilde|iranildes|iranildo|iranilson|iranir|irany|irapuan|irasema|iremar|irena|irenaldo|irene|ireneu|ireni|irenice|irenilda|irenilde|irenildes|irenildo|irenio|irenir|irenita|ireno|ires|iria|irian|iriane|irina|irinaldo|irineia|irineide|irinel|irineo|irinete|irineu|irio|iris|irislene|irismar|irisneide|irisvaldo|irla|irlan|irlana|irlanda|irlandia|irlane|irlene|irma|iron|irondina|ironi|ironildo|isa|isaac|isabel|isabela|isabele|isabeli|isabella|isabelle|isabelli|isabelly|isabely|isabete|isac|isack|isadora|isael|isaias|isair|isaira|isais|isak|isalina|isalra|isaltina|isaltino|isamar|isamara|isana|isanete|isaque|isaquel|isaqui|isaquiel|isau|isaulina|isaura|isaurina|isauro|ises|isete|isidio|isidora|isidorio|isidoro|isilda|isis|isla|islaine|islan|islandia|islane|islania|islene|ismael|ismail|ismair|ismar|ismenia|isnaldo|isolda|isolde|isolete|isolina|israel|isrrael|issac|istefane|istefani|ister|ita|itacir|itala|italia|itallo|italo|itamar|itamara|itamir|itana|itauana|itelvina|iuda|iure|iuri|iury|iva|ivair|ivalda|ivaldete|ivaldo|ivam|ivan|ivana|ivanaldo|ivanda|ivandir|ivando|ivandro|ivane|ivanei|ivaneide|ivanes|ivanessa|ivanete|ivaneti|ivani|ivania|ivanice|ivanil|ivanilce|ivanilda|ivanilde|ivanildes|ivanildo|ivanilsa|ivanilson|ivanilton|ivanilza|ivanio|ivanir|ivanira|ivanise|ivanize|ivano|ivanor|ivany|ivar|ive|ivens|iverson|ives|ivete|ivi|ivia|ivina|ivis|ivison|ivna|ivo|ivomar|ivon|ivonaldo|ivone|ivonei|ivoneide|ivonete|ivoneti|ivoni|ivonice|ivonilda|ivonilde|ivonildes|ivonildo|ivonilson|ivonir|ivson|ivy|iza|izaac|izabel|izabela|izabele|izabeli|izabella|izabelle|izabelli|izabelly|izabely|izabete|izac|izadora|izael|izaias|izair|izaira|izais|izak|izalra|izaltina|izaltino|izamara|izanete|izaque|izaquel|izaquiel|izaura|izequiel|izete|izidio|izidorio|izidoro|izilda|izildinha|izis|izolda|izolete|izolina|jabes|jabson|jaci|jaciana|jaciane|jaciara|jacicleide|jaciel|jaciele|jacieli|jacielma|jaciene|jacilda|jacileide|jacilene|jacimar|jacimara|jacineide|jacinete|jacinta|jacinto|jacione|jacir|jacira|jacirema|jacirene|jack|jackeline|jackison|jackline|jacksom|jackson|jacline|jaco|jacob|jaconias|jacqueline|jacques|jacsom|jacson|jacy|jacyra|jade|jadeilson|jader|jaderson|jadeson|jadi|jadiane|jadiel|jadielson|jadilson|jadina|jadir|jadison|jadna|jadsom|jadson|jady|jaedson|jael|jaelson|jaene|jaiana|jaiane|jaiara|jaider|jaidete|jaila|jailane|jailda|jailde|jaildo|jailma|jailsa|jailso|jailsom|jailson|jailto|jailtom|jailton|jailza|jaime|jaina|jainara|jaine|jaini|jair|jaira|jaires|jairo|jairon|jairton|jaisa|jaison|jaisson|jaiton|jaiza|jakeline|jaksom|jakson|jales|jaline|jalison|jalisson|jalmir|jamara|jamerson|james|jameson|jamesson|jamil|jamila|jamile|jamili|jamille|jamilli|jamilly|jamilson|jamilton|jamily|jamir|jamires|jamiro|jamis|jamison|jamisson|jan|jana|janailson|janailton|janaina|janaine|janair|janaira|janara|janayna|jandeilson|jander|janderson|jandeson|jandiara|jandilson|jandir|jandira|jandson|jane|janecleide|janeide|janes|janet|janete|janeti|jani|jania|janice|janicleia|janicleide|janiel|janiele|janieli|janielle|janielson|janiely|janifer|janilce|janilda|janilde|janildo|janile|janilson|janilton|janina|janine|janini|janio|janir|janira|janise|janison|janisson|jansen|januaria|januario|jany|jao|jaoa|jaqson|jaqueine|jaquelane|jaqueli|jaquelina|jaqueline|jaquelini|jaquelne|jaques|jaqueson|jaquison|jaquline|jarbas|jardeane|jardel|jardelina|jardelino|jardenia|jardeson|jardeu|jardiane|jardiel|jardiele|jardilene|jardilina|jardison|jardson|jari|jarina|jario|jarlan|jarlene|jarles|jarlison|jasiara|jasiel|jasira|jasmim|jasmin|jasmine|jasmira|jason|jassiara|jassira|jasson|jauri|javan|javier|jayane|jayme|jayne|jaziel|jazon|jeam|jean|jeana|jeanderson|jeandro|jeane|jeanete|jeani|jeanine|jeanne|jeci|jeciane|jecica|jecilene|jederson|jedson|jefersom|jeferson|jefersson|jefeson|jefesson|jeffersom|jefferson|jeffeson|jefson|jefte|jefter|jeice|jeiciane|jeilson|jeisa|jeise|jeisiane|jeison|jeiza|jelson|jemerson|jemima|jenaina|jenario|jeneci|jenefer|jeneffer|jenesio|jeni|jenice|jenife|jenifer|jeniffer|jenilda|jenildo|jenilson|jenilton|jenir|jenison|jenival|jenivaldo|jennefer|jennifer|jenniffer|jenny|jennyfer|jenoveva|jeny|jenyfer|jeorge|jeova|jeovan|jeovana|jeovane|jeovani|jeovania|jeovanna|jeraldo|jeremias|jerferson|jerfeson|jerfesson|jerfferson|jerffeson|jerlane|jermano|jeronima|jeronimo|jerre|jerri|jerry|jersom|jerson|jerusa|jeruza|jese|jesiane|jesica|jesiel|jeson|jesse|jesser|jessi|jessia|jessiane|jessica|jessika|jessilene|jessina|jessy|jessyca|jessyka|jesualdo|jesuel|jesuina|jesuino|jesuita|jesulino|jesus|jetulio|jeverson|jeziel|jheferson|jhemerson|jhenefer|jhenifer|jheniffer|jhennifer|jhennyfer|jhenyfer|jhessica|jhon|jhonas|jhonata|jhonatam|jhonatan|jhonatas|jhonatha|jhonathan|jhone|jhones|jhoni|jhonny|jhony|jhuan|jhulia|jhully|jhuly|jian|jilberto|jilda|jildasio|jildete|jildo|jilmar|jilmara|jilson|jilvan|jilvanete|jilvania|jimmy|jiovana|jiovane|jirlene|jisele|jiseli|jislaine|jislene|jiulia|jivaldo|jivanildo|jo|joa|joab|joabe|joabi|joabson|joaci|joacir|joacy|joadson|joaguim|joais|joaldo|joalison|joalisson|joan|joana|joanderson|joane|joanes|joanete|joanice|joanilson|joaninha|joanir|joanita|joanito|joanna|joao|joaqui|joaquim|joaquin|joaquina|joara|joares|joarez|joari|joas|joatan|job|jobert|jobson|jocasta|joceane|jocelaine|jocelene|joceli|jocelia|jocelina|jocelino|jocelio|jocelito|jocelma|jocemar|jocemara|jocemir|jociana|jociane|jociara|jocicleia|jocicleide|jociel|jociele|jocieli|jocielma|jociene|jocileia|jocileide|jocilene|jocimar|jocimara|jocinei|jocineia|jocineide|jocival|jocivaldo|jocivan|jodson|joe|joedna|joedson|joel|joelcio|joeli|joelia|joelice|joelina|joelio|joelison|joelita|joelito|joeliton|joelma|joelmir|joelmo|joelso|joelsom|joelson|joelton|joelza|joema|joemerson|joene|jofre|joge|johan|johann|john|johnata|johnatan|johnathan|johnny|johny|joice|joici|joiciane|joiciele|joicilene|joicy|joilda|joildo|joilma|joilsom|joilson|joilton|joina|joise|joison|joisse|jomar|jomara|jon|jonantan|jonas|jonata|jonatam|jonatan|jonatans|jonatas|jonatha|jonatham|jonathan|jonathas|jone|jonei|jones|jonh|jonhatan|jonhy|joni|joniel|jonielson|jonildo|jonilson|jonilton|jonis|jonison|jonivaldo|jonny|jony|joquim|joraci|jorcelino|jordan|jordana|jordane|jordania|jordano|jordao|jordelina|jordelino|jordi|jorge|jorgeane|jorgelina|jorgete|jorgiana|jorgiane|jorgina|jorje|jorlan|jos|josa|josafa|josafar|josana|josane|jose|josean|joseana|joseane|joseani|joseano|josecleide|josef|josefa|josefina|josefino|joseilda|joseilde|joseildo|joseilma|joseilson|joseilton|joseja|joselaine|joselane|josele|joseleide|joselene|joselha|joselho|joseli|joselia|joselice|joselina|joseline|joselino|joselio|joselita|joselito|joselma|josely|josemar|josemara|josemario|josemeire|josemi|josemilton|josemir|josenaide|josenaldo|josenei|joseneide|josenete|joseni|josenias|josenice|josenil|josenilda|josenilde|josenildes|josenildo|josenilson|josenilto|josenilton|josenir|josenira|josenita|joseph|josepha|josephina|joser|josete|joseva|joseval|josevaldo|josevan|josevania|joshua|josi|josia|josian|josiana|josiane|josiani|josiano|josiara|josias|josicleia|josicleide|josie|josiel|josiele|josieli|josielma|josielson|josiely|josiene|josiete|josilaine|josilane|josilda|josildo|josileia|josileide|josilene|josilma|josima|josimar|josimara|josimaria|josimario|josimeire|josimere|josina|josinaldo|josinalva|josinei|josineia|josineide|josinete|josino|josirene|josival|josivalda|josivaldo|josivam|josivan|josivane|josivania|josivanio|joslaine|josmar|josnei|josoe|josoel|josr|josue|josuel|josuer|josy|jota|joubert|jovair|jovana|jovane|jovani|jovania|jovelina|jovelino|jovenal|jovenil|jovenildo|jovenilson|jovenita|joventina|joventino|joviano|jovina|joviniano|jovino|jovita|joyce|joyse|joze|jozefa|jozelia|joziane|jozias|joziel|jozimar|juan|juana|juanita|juaquim|juares|juarez|juari|juberto|juca|jucara|jucelaine|jucelene|juceli|jucelia|jucelina|jucelino|jucelio|jucelma|jucemar|jucemara|juci|juciana|juciane|juciano|juciara|jucicleia|jucicleide|jucie|juciel|juciele|jucieli|juciene|jucier|jucilaine|jucilane|jucilei|jucileia|jucileide|jucilene|jucimar|jucimara|jucimeire|jucinara|jucinei|jucineia|jucineide|jucinete|jucirene|jucivaldo|jucivan|jucivania|judas|judete|judite|judith|judithe|juditi|judivan|judson|juiana|julana|juleide|julha|julhia|julhio|julho|juli|julia|julian|juliana|juliane|juliani|julianna|julianne|juliano|juliany|juliao|julie|juliel|juliele|julielson|juliene|julierme|julieta|juliete|julimar|julina|julinda|julio|julita|julival|julivan|jullia|julliana|jully|jullya|july|julya|julyana|jumar|jumara|junho|junia|juniel|junielson|juninho|junio|junior|jupira|juracema|juraci|juracir|juracy|jurandi|jurandir|jurandy|jurema|jusara|juscelia|juscelina|juscelino|juscelio|juscilene|juse|jusefa|juselia|juselino|jusilene|jusimara|jussara|jussiara|jussimara|justina|justiniano|justino|justo|juvan|juvanete|juvanildo|juvelina|juvelino|juvenal|juvencio|juvenil|juvenildo|juvenilson|juventina|juventino|juvercina|juvercino|juvina|juvino|juvita|kacia|kadu|kael|kaian|kaiane|kaic|kaick|kaik|kaike|kaiki|kaiky|kaila|kailaine|kailan|kailane|kailani|kailany|kaina|kainan|kaio|kaique|kaiqui|kaira|kairo|kairon|kaleb|kalebe|kalel|kaliana|kaliandra|kaliane|kalil|kalina|kaline|kalita|kamila|kamile|kamili|kamilla|kamille|kamilly|kamily|kamyla|kamylla|kananda|karem|karen|kariane|karin|karina|karine|karini|karinne|kariny|karita|karl|karla|karlene|karliane|karlla|karlos|karol|karolaine|karolayne|karolina|karoline|karoliny|karolyne|karyna|karyne|kasia|kassandra|kassia|kassiane|kassio|katarina|katarine|kate|katelin|katerine|katherine|kathia|kathleen|kathlen|katia|katiana|katiane|katiele|katieli|katiene|katilene|katiucia|katiuscia|katlen|katlin|katlyn|katrine|katy|katya|kaua|kauam|kauan|kauana|kauane|kauani|kauanne|kauanny|kauany|kaue|kaun|kaune|kawa|kawan|kawane|kawany|kawe|kayan|kayane|kayk|kayke|kayki|kayky|kayla|kaylaine|kaylane|kayllane|kayo|kayque|kazuko|kazuo|kecia|kedima|kedma|kedson|keiko|keila|keilane|keile|keiliane|keilla|keise|keite|keith|keiti|keitiane|keity|kele|kelem|kelen|keli|kelia|keliane|kelin|keline|kelison|kelita|keliton|kelle|kellem|kellen|kelli|kelliane|kelly|kellyane|kelma|kelson|kelton|kelve|kelven|kelvi|kelvia|kelvim|kelvin|kelvis|kelvyn|kely|kemeli|kemelly|kemely|kemile|kemili|kemilly|kemily|kened|kenede|kenedi|kenedy|kenia|kenio|kenji|kenned|kennedy|kenny|kenya|kenzo|kercia|kerem|keren|kerli|kerliane|kerlon|kerolaine|kerolayne|kerolen|kerolin|keroline|kerolyn|kesia|kesley|kessia|ketelem|ketelen|keteli|ketelim|ketelin|ketely|ketelyn|kethelen|kethelin|kethelyn|kethlen|kethlyn|ketili|ketilin|ketlem|ketlen|ketley|ketlim|ketlin|ketly|ketlyn|ketrin|kevelin|kevem|keven|keverson|kevi|kevilin|kevim|kevin|kevyn|keyla|keylla|kezia|kiane|kiara|kilma|kilvia|kim|kimberli|kimberlly|kimberly|kinberly|kissila|kiteria|kivia|klaus|klayton|kleber|kleberson|klebson|kledson|kleison|kleiton|kleverson|kleverton|kleyton|klinger|kuan|kyara|laci|lacir|lacy|ladi|ladir|ladislau|ladjane|lady|laecio|lael|laelson|laene|laercio|laerson|laerte|laertes|laerti|lafaete|lafaiete|laiana|laiane|laiara|laice|laide|laides|laiene|laila|lailson|lailton|laina|lainara|laine|laio|laion|lair|laira|lairton|lais|laisa|laise|laisla|laison|laissa|laisse|laiz|laiza|laize|lalesca|laleska|lamartine|lana|landerson|lane|lanna|lara|larah|laressa|lariane|larica|larice|larisa|larissa|larisse|lariza|larrisa|larrissa|laryssa|lasara|lasaro|lauan|lauana|lauanda|lauane|lauani|lauany|laudeci|laudecir|laudelina|laudelino|laudemir|laudemiro|laudenice|laudenir|laudiane|laudicea|laudiceia|laudiene|laudilene|laudilina|laudinei|laudineia|laudir|laura|laureane|laureano|laureci|laurem|lauren|laurencio|laurene|laureni|laurenice|laurentina|laurentino|laurete|lauri|lauriana|lauriane|lauriano|laurice|lauriceia|laurides|lauriene|lauriete|laurilene|laurina|laurinda|laurindo|laurineide|laurinete|laurino|laurita|laurizete|lauro|lavina|lavine|lavinea|lavinha|lavinia|layana|layane|layanne|layla|layne|layon|layra|lays|laysa|layse|laysla|layssa|layza|lazara|lazaro|lea|leadro|leana|leanderson|leando|leandra|leandro|leane|leani|leci|lecia|leciane|lecio|lecir|lecy|leda|ledi|lediana|lediane|ledir|ledson|leia|leiane|leiciane|leida|leide|leideane|leidi|leidiana|leidiane|leidijane|leidilene|leidimar|leidimara|leidinalva|leidjane|leidson|leidy|leila|leilane|leiliana|leiliane|leilson|leilton|leir|leiriane|leisa|leise|leisiane|leison|leiticia|leiva|leiziane|lelia|leliane|lelio|lelis|lemuel|lena|lenaldo|lenara|lenardo|lendro|lene|leni|lenice|lenilce|lenilda|lenilde|lenildo|lenilson|lenilton|lenilza|lenir|lenira|lenise|lenita|lenivaldo|lenize|lennon|leno|lenoir|lenon|leny|leo|leobino|leocadia|leocadio|leocir|leodir|leolina|leomar|leomara|leomir|leon|leona|leonado|leonaldo|leonam|leonan|leonara|leonard|leonarda|leonardo|leoncio|leondas|leondina|leone|leoneide|leonel|leones|leonete|leoni|leonia|leonice|leonici|leonicio|leonida|leonidas|leonides|leonidia|leonidio|leonil|leonila|leonilda|leonilde|leonildes|leonildo|leonilia|leonilson|leonina|leonir|leonira|leonis|leonita|leonizia|leonor|leonora|leonrdo|leontina|leontino|leopoldina|leopoldino|leopoldo|leornado|leornardo|leovaldo|leslie|lessandra|lessandro|letcia|lethicia|letica|leticia|letycia|leuda|leudiane|leunice|leuza|levi|levina|levindo|levino|levir|levy|lia|liamar|liamara|lian|liana|liandra|liandro|liane|liara|libania|libera|liberalina|liberato|liberio|libia|licia|liciana|liciane|licinio|licio|lidia|lidiana|lidiane|lidiani|lidinalva|lidio|lidiomar|lidomar|liduina|liedson|liege|lielson|liene|liete|ligia|ligiane|lila|lili|lilia|liliam|lilian|liliana|liliane|liliani|lillian|lina|linaldo|linalva|lincoln|lincon|linda|lindaci|lindacir|lindalra|lindalva|lindamar|lindamara|lindamir|lindaura|lindauva|lindemberg|lindenberg|lindete|lindiane|lindinaldo|lindinalva|lindines|lindolfo|lindomar|lindoval|lineia|linete|lineu|liniker|lino|liomar|lionete|lira|liria|lirian|liriane|liriel|lirio|lis|lisa|lisandra|lisandro|lisane|lisangela|lisete|lisia|lisiane|lislaine|lislane|lismar|lissa|lissandra|liuz|livaldo|livea|livia|livian|liviane|livino|livio|livramento|liz|liza|lizandra|lizandro|lizete|lizia|liziane|loana|loane|loeci|logan|lohan|lohana|lohane|lohany|loiane|loide|loise|loiva|lolita|lonardo|loni|loraci|loraine|loran|lorana|lorane|lorani|lorany|lorayne|lordes|lore|loreci|loren|lorena|lorenca|lorenco|lorene|loreni|lorenna|loreno|lorenso|lorenza|lorenzo|lori|loriane|lorinaldo|lorisval|lorisvaldo|lorita|lorival|lorivaldo|lorivan|lorraine|lorrainy|lorran|lorrana|lorrane|lorrani|lorrany|lorrayne|lotario|loudes|louise|lourdes|lourena|lourenca|lourenco|lourinaldo|lourisvaldo|lourival|lourivaldo|lua|luam|luan|luana|luanda|luanderson|luane|luani|luanna|luanny|luany|luara|lubia|luca|lucas|lucca|luccas|luceia|lucelena|lucelene|luceli|lucelia|lucelina|lucelio|lucena|luceni|lucenilda|lucenildo|lucenir|luci|lucia|lucian|luciana|luciane|luciani|luciano|luciara|lucicleia|lucicleide|lucidalva|lucideia|lucidia|lucidio|luciel|luciele|lucieli|lucielma|luciene|lucieni|luciete|lucijane|lucila|lucilaine|lucilane|lucilda|lucilea|lucilei|lucileia|lucileide|lucilena|lucilene|lucileni|lucilia|lucilio|lucima|lucimar|lucimara|lucimare|lucimari|lucimaria|lucimario|lucimary|lucimeire|lucimere|lucimeri|lucina|lucinaldo|lucinalva|lucinara|lucinda|lucindo|lucine|lucinea|lucinei|lucineia|lucineide|lucinete|lucino|lucio|luciola|luciomar|lucir|lucirene|lucival|lucivalda|lucivaldo|lucivan|lucivanda|lucivando|lucivane|lucivani|lucivania|lucivanio|luclecia|lucrecia|lucy|ludiane|ludimila|ludmila|ludmilla|ludovico|luene|lui|luiana|luiane|luiano|luide|luidi|luigi|luis|luisa|luise|luismar|luiz|luiza|luize|luizete|luizia|luizinho|luizmar|lukas|luma|luna|lunara|lunna|lupercio|lurde|lurdes|lurdiane|lusia|lusiana|lusiane|lusiene|lusilene|lusimar|lusineide|lusinete|luz|luza|luzanira|luzeni|luzenilda|luzenir|luzenira|luzia|luziana|luziane|luziano|luziene|luziete|luzilene|luzimar|luzimara|luzimeire|luzinaldo|luzinalva|luzineia|luzineide|luzinete|luzirene|luzitania|luzivaldo|luzivania|lyandra|lydia|lygia|lyvia|ma|mabel|mabia|macario|macela|macelino|macelo|macia|maciana|maciane|maciano|maciel|maciele|macilene|macilio|macio|macos|macsuel|madalena|madison|madson|maecelo|maele|maeli|maelson|maely|maercio|mafalda|magali|magaly|magarete|magarida|magda|magdalena|magdiel|magna|magno|magnolia|magnos|magnum|magnus|maia|maiana|maiane|maiara|maic|maick|maico|maicol|maicom|maicon|maida|maiele|maik|maike|maikel|maiki|maiko|maikom|maikon|maiky|maila|mailane|mailda|mailde|mailon|mailsa|mailson|mailton|mailza|maina|mainara|maine|maique|maiquel|maiquele|maira|maire|maires|mairia|mairla|mairo|mairon|mairton|maisa|maise|maison|maissa|maite|maiza|makson|maksuel|malaquias|malena|malene|malricio|malu|malvina|mamede|mamedio|manasses|manel|manelito|manoel|manoela|manoele|manoeli|manoelina|manoelito|manoella|manuel|manuela|manuele|manueli|manuelina|manuelito|manuella|manuelle|manuelly|mara|maraisa|maraiza|marcal|marcel|marcela|marcele|marcelene|marceli|marcelia|marcelina|marcelino|marcelio|marcella|marcelle|marcelli|marcello|marcelly|marcelo|marcely|marci|marcia|marcial|marciana|marciane|marciano|marcicleide|marciel|marciela|marciele|marcieli|marciene|marcilane|marcilei|marcileia|marcileide|marcilene|marcilia|marcilio|marcilon|marcina|marcio|marcione|marcionei|marcionila|marcionilia|marcionilio|marcius|marcleide|marco|marcolina|marcolino|marconde|marcondes|marcone|marcones|marconi|marcos|marculino|marcus|mardem|marden|mardone|mardonio|mareli|marelo|maressa|margaret|margarete|margareth|margarethe|margareti|margarida|margarita|mari|maria|mariade|mariah|mariajose|marialda|marialva|marian|mariana|mariane|mariangela|mariani|marianna|marianne|mariano|mariany|mariazinha|maribel|marice|mariceia|maricelia|maricelma|marici|maricio|maricleia|maricleide|maridalva|maridete|marie|mariel|mariela|mariele|marielen|marieli|marielle|marielly|marielson|mariely|marielza|mariene|marieta|mariete|marijane|marila|marilaine|marilande|marilandia|marilane|marilda|marilde|marildes|marildo|marile|marilea|marilei|marileia|marileide|marilena|marilene|marileni|marilete|marileusa|marileuza|marilha|marili|marilia|marilice|marilis|marilisa|marilise|mariliza|marilsa|marilson|marilu|mariluce|mariluci|marilucia|marilurdes|mariluz|marilza|marimar|marina|marinalda|marinaldo|marinalva|marinara|marine|marinei|marineia|marineide|marineis|marinelia|marinelza|marines|marinete|marineti|marineusa|marineuza|marinez|marinha|marinho|marinice|marinilda|marinilde|marinilza|marinita|marino|mario|marion|marione|maris|marisa|marisangela|marise|mariselma|marisete|marisia|marisol|marison|marissa|marissol|maristela|marister|marisvaldo|marita|maritania|mariuda|mariusa|mariuza|marival|marivalda|marivaldo|marivan|marivanda|marivane|marivania|marivete|marivone|mariza|marizane|marizangela|marize|marizelia|marizete|marizilda|marjore|marjori|marjorie|marjory|mark|marla|marlan|marlei|marleide|marlen|marlena|marlene|marleni|marlete|marley|marli|marlia|marliane|marlice|marliene|marliete|marlinda|marlir|marlise|marlison|marlisson|marlize|marllon|marlo|marlom|marlon|marlos|marluce|marluci|marlucia|marlucio|marlus|marly|maro|maros|marques|marrone|marta|marteus|martha|martiliano|martim|martin|martina|martinha|martinho|martiniano|martins|marvin|marx|mary|marya|maryana|maryane|mates|mateu|mateus|mathes|matheu|matheus|mathias|mathilde|matias|matilde|matildes|matteus|mattheus|matusalem|matuzalem|maura|maurcio|mauren|mauri|mauricea|mauriceia|mauricelia|mauricelio|maurici|mauricia|mauricio|maurico|maurilho|maurilia|maurilio|maurilo|maurina|maurino|maurio|maurivan|mauriza|mauro|maury|maviael|max|maxi|maxima|maximiano|maximiliano|maximino|maximo|maxmiliano|maxsuel|maxuel|maxwel|maxwell|maya|mayana|mayane|mayara|mayck|mayco|maycom|maycon|mayk|mayke|mayko|maykon|mayla|maylon|maynara|mayra|mayron|maysa|mayumi|mayza|mecia|mecias|meire|meiri|meiriane|meiriele|meirilane|meirilene|meiry|mel|melani|melania|melanie|melica|melicia|melina|meline|melisa|melissa|melita|melk|melque|melquesedeque|melquiades|melquides|melquisedeque|melyssa|mercedes|merces|merci|mercia|mercio|mere|meri|merian|meriane|meriele|mery|mesaque|mesias|messias|meyre|micael|micaela|micaele|micaeli|micaella|micaelle|micaelly|micaely|micaias|micarla|michael|michaela|michaele|michaeli|michel|michela|michele|micheli|micheline|michell|michelle|michelli|michelly|michely|micilene|mickael|midia|midiam|midian|mieko|migel|miguel|miguelina|mikael|mikaela|mikaele|mikaeli|mikaella|mikaelle|mikaelly|mikaely|mike|mikeias|mikele|mikeli|mila|milaine|milana|milane|milca|milda|mileide|milena|milene|mileni|mileny|miler|miliana|miliane|militao|milka|milla|millena|millene|miller|milson|milta|milto|miltom|milton|milva|milza|mineia|minelvina|minervina|minervino|minguel|miqueas|miqueias|miquel|miquele|miqueli|miquelina|mira|miraci|miraildes|miralda|miraldo|miralva|miranda|mirani|mireia|mirela|mirele|mireli|mirella|mirelle|mirelli|mirelly|mirely|mirene|miria|miriam|mirian|miriana|miriane|miriele|mirieli|mirim|mirla|mirlane|mirlei|mirlene|mirna|miro|mirosmar|mirta|mirtes|mirtis|misael|mislaine|mislane|mislene|missias|missilene|mitiko|mizael|moab|moabe|moaci|moacir|moacyr|moara|modesta|modesto|moema|mohamed|moiseis|moises|moizes|mona|monalisa|monaliza|monara|monia|monica|moniele|monik|monike|monique|moniqui|monise|monize|monoel|morgana|morilo|moseis|moyses|mozar|mozart|mria|msria|mucio|muller|munique|munir|muriel|muriele|murillo|murilo|mylena|myllena|myrella|myriam|myrian|naara|nabor|nacelio|nadi|nadia|nadiane|nadiele|nadila|nadilson|nadine|nadini|nadir|nadison|nadja|nadjane|nadson|nael|naeli|naelson|naely|nagela|nagib|nagila|naia|naiana|naiane|naiani|naiara|naide|naiele|naieli|naila|nailane|nailda|nailde|naildes|naildo|nailma|nailsa|nailson|nailton|nailza|naina|naine|nair|naira|nairo|nairon|naisa|naise|naiza|najara|najila|najla|nalanda|nalbert|naldo|nalia|nalva|nalzira|nanci|nancir|nancy|nanda|nando|nao|naomi|naor|napoleao|nara|narcelio|narcisa|narcisio|narciso|narcizo|naria|nariane|narjara|nascimento|nata|natacha|natael|natal|natale|natalha|natali|natalia|nataliane|natalice|natalicia|natalicio|natalie|natalina|nataline|natalino|natalio|natally|nataly|natam|natan|natana|natanael|natane|natanel|natani|natania|nataniel|nataniele|natany|natascha|natasha|natercia|nathali|nathalia|nathalie|nathally|nathaly|nathalya|nathan|nathanael|nathany|nathiele|natiane|natiel|natiele|natieli|natielle|natielly|natiely|natila|natividade|nauan|nauana|nauane|naum|naura|nayana|nayane|nayanne|nayara|nayla|nayra|nazare|nazareno|nazareth|nazario|nazilda|nazir|nazira|neci|necy|nedi|nedina|nedio|nedir|nedson|neemias|nei|neia|neida|neide|neidi|neidiane|neidson|neil|neila|neilane|neilda|neilde|neildes|neiliane|neilma|neilor|neilson|neilton|neilza|neimar|neire|neise|neiton|neiva|neivaldo|nelci|nelcilene|nelcina|nelcinda|nelcir|nelcy|nelda|neldo|neli|nelia|neliane|nelice|nelida|nelio|nelita|nelito|nelly|nelma|nelsa|nelsi|nelsina|nelso|nelsom|nelson|nelton|nely|nelza|nemesio|nemias|nena|nerci|nereida|nereide|nereu|neri|neria|nerio|nerisvaldo|nerivaldo|nerivan|nerli|nero|nery|nesia|nesio|nestor|nete|neto|neuci|neuda|neuma|neura|neuraci|neuri|neurivan|neusa|neuseli|neusi|neuson|neuton|neuza|neuzeli|neuzi|neuzita|neves|nevio|neviton|newton|ney|neyde|nezia|niara|nicacio|nicanor|nicassio|nice|nicea|niceia|nicelia|nicholas|nicia|nickolas|nickson|nicodemos|nicola|nicolas|nicolau|nicole|nicoli|nicolina|nicollas|nicolle|nicolli|nicolly|nicoly|nidia|niedja|niedson|niele|nieli|nielson|nikolas|nila|nilberto|nilce|nilcea|nilceia|nilcelia|nilciane|nilcilene|nilda|nilde|nildes|nildete|nildo|nilma|nilmar|nilmara|nilo|nilsa|nilse|nilseia|nilsete|nilso|nilsom|nilson|nilta|nilto|niltom|nilton|nilva|nilvado|nilvaldo|nilvan|nilvana|nilvania|nilvia|nilvo|nilza|nilze|nilzete|nilzo|nina|ninfa|nino|nira|niraldo|nirce|nisia|nita|niuza|niva|nivalda|nivaldo|nivania|nivea|nivia|nivio|nixon|nizete|nizia|noberto|noe|noel|noeli|noelia|noelio|noelma|noelson|noely|noema|noeme|noemi|noemia|noemir|noemy|nonata|nonato|nora|noranei|norberto|norival|norivaldo|norma|normando|normeide|normelia|normelio|norton|nubia|nunes|nuno|nuria|nycolas|nycole|obadias|obede|oberdan|ocelio|ocilene|ocimar|octavio|odacir|odailson|odailton|odair|odaisa|odaleia|odalia|odalio|odecio|odelia|odemar|odemir|odenilson|odenir|odete|odeti|odette|odil|odila|odilei|odileia|odilene|odilha|odilia|odilio|odilo|odilom|odilon|odilson|odimar|odinei|odineia|odir|odirlei|odivaldo|odivan|odon|odorico|ofelia|ohana|olair|olanda|olando|olavio|olavo|oldair|oldemar|olegario|olendina|olga|olgarina|oli|olicio|olidia|olidio|olimar|olimpia|olimpio|olina|olinda|olindina|olindo|olinto|oliria|oliva|olival|olivaldo|olivan|olivar|oliveira|oliveiro|oliveiros|oliver|oliverio|olivia|olivina|olivino|olivio|olivo|olmiro|omar|omero|onaldo|ondina|oneida|oneide|onelia|onesia|onesimo|onesio|onezio|onias|onice|onilda|onildo|onilia|onira|onivaldo|onofra|onofre|onorato|onorina|onorio|ontonio|oraci|oracio|oraide|orandina|ordalia|ordalina|ordilei|oreste|orestes|orias|orides|oriel|orion|orismar|orisvaldo|orival|orivaldo|orlanda|orlandina|orlandino|orlando|orlean|orleans|orlei|orlene|orli|orlinda|orlindo|ormezinda|orminda|ormindo|ortencia|osair|osana|oscalina|oscar|oscarina|oscarino|oscarlina|oseas|oseias|oselia|osias|osiel|osimar|osires|osiris|osma|osmael|osmair|osman|osmando|osmani|osmano|osmar|osmarina|osmarino|osmario|osmilda|osmildo|osmir|osmira|osmundo|osnei|osni|osnildo|osnir|osorio|osvado|osvair|osvalda|osvaldina|osvaldino|osvaldir|osvaldo|osvino|oswaldo|otaciana|otaciano|otacilia|otacilio|otair|otaniel|otavia|otaviana|otaviano|otavio|otelina|otelino|othon|otilha|otilia|otilio|oto|oton|otoniel|otto|ovidia|ovidio|ozair|ozana|ozeas|ozeias|ozelia|ozeni|ozenir|oziane|ozias|oziel|ozilene|ozimar|ozires|ozita|ozorio|pabline|pablo|pabulo|pacifico|padre|palloma|palmira|palmiro|paloma|pamala|pamela|pamella|pamila|paola|paolla|paolo|paplo|paricia|paschoal|pascoa|pascoal|pascoalina|pastora|paticia|patrcia|patria|patric|patrica|patrici|patricia|patricio|patrick|patrik|patrike|patrine|patrique|patrocinia|patrocinio|paul|paula|pauliana|pauliane|paulina|pauline|paulinho|paulino|paulo|paumira|pauo|pedra|pedrelina|pedrina|pedrinho|pedro|pedrolina|penelope|penha|perci|percilia|perciliana|percilio|percio|percival|pericles|perivaldo|perla|perola|perolina|perpetua|persio|peter|peterson|petra|petrina|petronila|petronilha|petronilia|petronilio|petronio|petrucia|petrucio|petrus|petterson|phelipe|philip|philipe|philippe|phillipe|piedade|pierina|piero|pierre|pietra|pietro|pilar|pio|piter|plabo|placido|plinio|poliana|poliane|polliana|pollyana|pollyanna|polyana|porfirio|poulo|pricila|pricilla|primo|priscila|priscilla|prisila|procopio|protasio|pulo|pureza|pyetro|queila|quele|quelen|queli|queliane|quenia|querem|queren|quesia|quezia|quiara|quilherme|quintino|quirino|quiteria|quiterio|rachel|radames|radija|rael|raeli|raelson|rafae|rafael|rafaela|rafaele|rafaeli|rafaella|rafaelle|rafaelly|rafaely|rafal|rafel|rafhael|raguel|rai|raian|raiana|raiane|raiani|raianne|raiany|raiara|raica|raiele|raiene|raifran|raika|raila|railan|railana|railander|railane|railda|railde|raildo|railene|railma|railon|railson|railton|raimara|raimndo|raimuda|raimudo|raimumdo|raimunda|raimundo|raimuno|raina|rainan|rainara|raine|rainer|rainundo|raique|rair|raira|raires|raisa|raisla|raison|raissa|raiza|rakel|ralf|ralison|ralph|ramalho|ramao|ramila|ramile|ramilson|ramilton|ramira|ramires|ramiro|ramom|ramon|ramona|ramone|ramos|ramunda|ramundo|rana|ranata|rander|randerson|rangel|rani|rania|raniel|raniela|raniele|ranieli|ranielle|ranielly|raniely|raniere|ranieri|ranilson|ranna|ranufo|ranulfo|raone|raoni|raphael|raphaela|raphaella|raquel|raquele|raqueli|raqueline|raquely|rariane|rarison|rasana|rasangela|rau|rauan|rauana|rauane|raul|raulina|raulino|rauni|ravel|ravena|ravi|ravila|ray|rayan|rayana|rayane|rayani|rayanne|rayara|rayca|rayka|rayla|raylan|raylane|raylla|raylson|raymundo|rayna|raynara|rayne|rayner|raynne|rayra|raysa|rayssa|rayza|rebeca|rebecca|rebeka|rebert|refael|regane|regeane|reges|regia|regiana|regiane|regiani|regilaine|regilane|regilda|regildo|regilene|regina|reginado|reginalda|reginaldo|reginalva|regineide|regino|regio|regis|regivaldo|regivan|regivania|reijane|reila|reinado|reinalda|reinaldo|reinan|reinilda|reinildo|reinilson|reinoldo|reis|rejane|rejiane|rejina|rejinaldo|remerson|remi|remilson|remo|rena|renaldo|renam|renan|renara|renata|renate|renato|rene|rener|reni|renilda|renilde|renildes|renildo|renilson|renilton|renilza|renison|renita|renivaldo|rennan|renner|reno|reny|renzo|rerison|revelino|reynaldo|rhaissa|rhana|rhayssa|rhian|rhuan|rhyan|riam|rian|riana|riane|ribamar|ricado|ricard|ricarda|ricardina|ricardo|richad|richard|richarde|richardi|richardison|richardson|richarlison|richele|richerd|rick|rickson|ridrigo|rikelme|rilare|rilari|rilary|rilda|rildo|rillary|rilson|rilton|rilza|rina|rinaldo|riquele|riquelme|riquelmi|risalva|risia|risolene|risoleta|risomar|risonaldo|risoneide|risonete|rita|ritiele|ritieli|rivael|rivail|rivair|rivalda|rivaldo|rivanda|rivaneide|rivania|rivanildo|rivelino|rivia|rizia|robelia|robenildo|robenilson|roberia|roberio|robero|roberson|robert|roberta|roberte|roberth|roberti|robertina|robertino|roberto|roberval|robervaldo|robervan|robervania|robeson|robeto|robeval|robinson|robisom|robison|robsom|robson|rochele|rocilda|rock|rodigo|rodinei|rodiney|rodnei|rodney|rodofo|rodolfo|rodolpho|rodrgo|rodrigo|rodrigues|rodrio|rodson|roerto|rogaciano|roge|rogelio|roger|rogeria|rogerio|rolando|roldao|rolf|romaldo|romana|romano|romao|romar|romaria|romario|romel|romelia|romenia|romeo|romerio|romerito|romero|romes|romeu|romilda|romildo|romilson|romilton|romoaldo|romolo|romualdo|romulo|ronald|ronalda|ronalde|ronaldi|ronaldo|ronam|ronan|rondinele|rondineli|rone|ronei|roneide|rones|roney|roni|roniclei|ronie|roniel|roniele|ronieli|ronielson|ronier|roniere|ronieri|ronilda|ronildo|ronilso|ronilson|ronilton|ronis|ronise|ronison|ronival|ronivaldo|ronivan|ronivon|ronnie|ronny|rony|roosevelt|roque|roquelina|roqueline|rosa|rosagela|rosalba|rosaldo|rosalha|rosali|rosalia|rosalice|rosalina|rosalinda|rosalino|rosalva|rosalvo|rosamaria|rosana|rosane|rosanea|rosanela|rosangela|rosani|rosania|rosanira|rosanjela|rosano|rosany|rosaria|rosario|rosaura|rose|roseana|roseane|roseani|rosecleia|rosecleide|rosecler|roselaine|roselandia|roselane|rosele|roselei|roseleia|roseleide|roselena|roselene|roseli|roselia|roselina|roseline|roselio|roselir|roselita|roselma|rosely|rosemaire|rosemar|rosemara|rosemare|rosemari|rosemaria|rosemarie|rosemary|rosemberg|rosemeire|rosemere|rosemeri|rosemery|rosemilda|rosemir|rosemira|rosemiro|rosena|rosenaldo|rosenberg|rosendo|rosene|rosenei|roseneia|roseneide|rosenete|roseni|rosenice|rosenil|rosenilda|rosenilde|rosenildes|rosenildo|rosenilson|rosenilton|rosenir|rosenira|rosenita|roseno|roseny|rosete|roseval|rosevaldo|rosevania|rosi|rosiana|rosiane|rosiani|rosiclea|rosiclei|rosicleia|rosicleide|rosicler|rosidete|rosiel|rosiele|rosieli|rosielma|rosiene|rosiete|rosilaine|rosilandia|rosilane|rosilda|rosildo|rosilea|rosilei|rosileia|rosileide|rosilena|rosilene|rosileni|rosilete|rosilma|rosimar|rosimara|rosimare|rosimari|rosimaria|rosimario|rosimary|rosimeira|rosimeire|rosimeiri|rosimere|rosimeri|rosimery|rosina|rosinalda|rosinaldo|rosinalva|rosinei|rosineia|rosineide|rosineire|rosinete|rosinha|rosirene|rosita|rosival|rosivalda|rosivaldo|rosivan|rosivane|rosivania|rosmari|rosnei|roson|rossana|rosy|rovena|rovilson|roza|rozalia|rozalina|rozana|rozane|rozangela|rozeane|rozeli|rozelia|rozeni|rozenilda|roziane|rozilda|rozilene|rozimar|rozimeire|rozineide|rozinete|ruam|ruama|ruan|ruana|ruane|rubem|ruben|rubenildo|rubenilson|rubenita|rubens|ruberval|rubes|rubi|rubia|rubiana|rubiane|rubson|rudi|rudimar|rudinei|rudival|rudnei|rudney|rudson|rufina|rufino|rui|rut|rute|ruth|ruthe|ruthi|ruti|rutiane|rutiele|rutileia|rutilene|rutineia|ruty|ruy|ryam|ryan|saara|sabastiana|sabastiao|sabina|sabino|sabrina|sabrine|sadi|sadir|sadra|sadraque|sady|safira|saiane|said|saimom|saimon|saionara|saira|salatiel|sales|salesio|salete|salim|salma|salmo|salomao|salome|salustiano|salvador|salvadora|salvelina|salviano|salvina|salvino|salvio|samanda|samanta|samantha|samara|samaria|samea|samela|sami|samia|samila|samile|samili|samille|samilly|samily|samir|samira|samire|samires|samoel|samuel|samya|samyra|sanara|sancler|sander|sanderson|sandi|sandoval|sandra|sandreane|sandreli|sandriele|sandrieli|sandrine|sandro|sandy|sangela|sani|sania|saniele|sanny|sansao|santa|santana|santiago|santilha|santilia|santina|santinha|santino|santo|santos|sany|sara|sarah|sarha|sarita|sasha|satiko|satiro|saturnina|saturnino|saul|saulo|savana|savia|savio|saymon|sayonara|sayuri|scarlet|scheila|schirlei|schirley|seastiao|sebartiana|sebartiao|sebasiao|sebastao|sebastia|sebastian|sebastiana|sebastiao|sebastina|sebastio|sebatiana|sebatiao|secilia|sedenir|segio|seila|selena|selene|seleste|selestina|selestino|seli|selia|seliane|selina|selio|selita|selma|selmar|selmira|selmo|selso|selson|selton|selvina|selvino|semilda|senhora|senhorinha|seni|senilda|senira|serafim|serafin|serafina|serena|sergia|sergiane|sergina|sergio|serio|serjio|serjo|serli|servulo|sesar|setembrino|severa|severiana|severiano|severina|severino|severo|sevirino|sezar|shaiane|shaiene|shana|shara|sharlene|sharles|sharon|shayane|shayene|sheila|sheilla|sheron|sheyla|shiley|shirle|shirlei|shirleide|shirlene|shirley|siane|sibele|sibeli|sibila|sicera|sicero|sid|sidalia|sidclei|sidcley|sidenei|sidiane|sidiclei|sidilene|sidimar|sidinei|sidineia|sidiney|sidmar|sidnei|sidneia|sidney|sidonia|sila|silas|silda|sildo|sileia|sileide|silene|silesia|silma|silmar|silmara|silmaria|silva|silval|silvaldo|silvan|silvana|silvandira|silvane|silvanei|silvaneide|silvanete|silvani|silvania|silvanildo|silvanio|silvanir|silvanira|silvano|silvelena|silveria|silverio|silvestre|silvete|silvia|silviana|silviane|silvina|silvinha|silvino|silvio|silvo|silvonei|simao|simara|simeao|simeia|simiao|simon|simone|simoni|simonia|simonica|simony|simplicio|sinara|sindy|sineia|sineide|sinesia|sinesio|sinezio|sinira|sinomar|sinthia|sintia|sinval|sinvaldo|siomara|sione|sipriano|sirene|siria|sirilo|sirineu|sirio|sirlaine|sirlandia|sirlane|sirlei|sirleia|sirleide|sirlene|sirlete|sirley|siro|sival|sivaldo|sivana|sivanildo|sivia|sivio|sivirina|sivirino|sivonaldo|soane|socorro|socrates|soeli|sofhia|sofia|solage|solaine|solane|solange|solanje|solano|soledade|solene|soleni|soliane|solidade|solimar|solismar|solon|sonara|soneide|sonha|sonia|sonilda|sophia|sophie|soraia|soraya|sostenes|souza|stanley|stefan|stefane|stefani|stefania|stefanie|stefanni|stefanny|stefano|stefany|steffani|steffany|stefhany|stela|stella|stenio|stephane|stephani|stephanie|stephanny|stephany|ster|stevan|sthefane|sthefani|sthefanie|sthefanny|sthefany|suane|suani|sueide|suelaine|suelane|suele|sueleide|suelem|suelen|suelena|suelene|sueli|suelia|suelin|suelio|suelir|suellem|suellen|suelli|suelly|suelma|suely|suene|sueni|suenia|suerda|sufia|suiane|sula|sulamita|suleide|sulene|suliane|sulivan|sumaia|sumara|sumira|sunamita|surama|susan|susana|susane|susete|susi|susiane|susy|suyane|suzamar|suzamara|suzan|suzana|suzane|suzani|suzanne|suze|suzeli|suzete|suzi|suziane|suzilene|suzy|sylvia|sylvio|tabata|tabita|tacia|taciana|taciane|taciano|taciara|taciele|tacila|tacio|tacisio|tadeu|tafarel|tahis|taiana|taianara|taiane|taiani|taiara|taiene|taila|tailaine|tailan|tailana|tailane|tailine|tailon|tailor|tailson|taimara|taina|tainah|tainan|tainar|tainara|taine|taira|taires|tairine|tairini|tairone|tais|taisa|taise|taislaine|taislane|taison|taissa|taisson|taiz|taiza|taize|takashi|tales|talia|taliane|taline|talis|talisom|talison|talissa|talisson|talita|talitha|talles|talyson|talyta|tamar|tamara|tamares|tamaris|tami|tamila|tamile|tamiles|tamili|tamilis|tamira|tamires|tamirez|tamiris|tammy|tamy|tamyres|tanara|tancredo|tanea|tania|taniele|tanise|tarcia|tarciana|tarciane|tarciano|tarcila|tarcilia|tarcilio|tarcio|tarcisia|tarcisio|tarciso|tarcizio|tarik|tarsila|tarsio|tarso|tassia|tassiana|tassiane|tassila|tassio|tasso|tathiana|tathiane|tati|tatiana|tatiane|tatiani|tatiany|tatiara|tatiele|tatieli|tatiely|tatiene|tatila|tatine|tatyane|taua|tauan|tauana|tauane|tauani|tauany|taune|tawan|tawane|tayana|tayane|tayara|tayla|taylane|taylon|taylor|tayna|taynar|taynara|tayne|tayrone|tays|taysa|tayse|tayson|tayssa|tecio|tecla|teilor|teles|telma|telmo|telvina|temistocles|tenorio|teo|teobaldo|teodomiro|teodora|teodorico|teodoro|teofila|teofilo|teotonio|tercia|tercilia|tercilio|tercio|terencio|teresa|teresina|teresinha|tereza|terezina|terezinha|tereznha|terizinha|terrezinha|tersinha|tertuliano|terzinha|teuma|thabata|thadeu|thaiana|thaiane|thaiany|thaila|thailane|thaina|thainara|thaine|thais|thaisa|thaise|thaissa|thaiz|thaiza|thales|thalia|thaline|thalis|thalison|thalisson|thalita|thalles|thallys|thalya|thalys|thalyson|thalyta|thamara|thamires|thamiris|thamirys|thamyres|thania|tharles|thatiana|thatiane|thauan|thauana|thauane|thauany|thayana|thayane|thayanne|thayla|thaylane|thaylla|thayna|thaynara|thayne|thays|thaysa|thayse|thayssa|thelma|theo|theodoro|theresa|theresinha|thereza|therezinha|thiago|thiao|thiara|thiego|thierry|thifany|thigo|thomas|thomaz|thuane|thuany|thulio|thyago|tiago|tiana|tiane|tiao|tiara|tiberio|tiburcio|ticiana|ticiane|tiego|tiele|tieli|tierry|tifane|tifani|tifany|tiffany|timoteo|timotio|tina|tito|tobias|tom|tomais|tomas|tomasia|tomaz|tomazia|tome|toni|tonia|toniel|tony|toshiko|toshio|trafico|trajano|tricia|trindade|tuane|tuani|tuany|tulio|ualace|ualas|ualison|ualisson|uanderson|uarlei|ubaldina|ubaldino|ubaldo|ubiraci|ubirajara|ubirata|ubiratam|ubiratan|udison|udo|udson|ueder|uedson|uelinton|uelison|ueliton|uelson|uelton|uemerson|uendel|uender|uenderson|ueslei|uesley|ueverton|ugo|uiara|uiliam|uilian|uiliane|uillian|uilma|uilson|uilton|uliana|ulices|ulises|ulisses|ulysses|umbelina|umberto|unberto|urania|urbano|urias|uriel|ursula|ursulina|uziel|vadecir|vademir|vaderlei|vadir|vadirene|vagna|vagne|vagner|vagno|vaguiner|vailson|vailton|val|valber|valberto|valcenir|valci|valcilene|valcimar|valcinei|valcir|valcira|valda|valdair|valdean|valdeane|valdeci|valdecio|valdecir|valdecira|valdecy|valdei|valdeia|valdeilson|valdeir|valdelene|valdeli|valdelice|valdelici|valdelicia|valdelicio|valdelina|valdelino|valdelir|valdelirio|valdelucia|valdemar|valdemi|valdemilson|valdemir|valdemira|valdemiro|valdene|valdenei|valdeni|valdenia|valdenice|valdenicio|valdenilson|valdenio|valdenir|valdenira|valdenis|valdenise|valdeniza|valdenize|valdenor|valdenora|valdeque|valder|valderci|valderes|valderez|valderi|valderice|valderina|valderio|valderir|valderlan|valderlei|valderson|valdes|valdeson|valdete|valdeti|valdevan|valdevina|valdevino|valdevir|valdez|valdi|valdiana|valdiane|valdice|valdiceia|valdicelia|valdiclei|valdicleia|valdiene|valdilei|valdileia|valdileide|valdilene|valdimar|valdimir|valdimira|valdimiro|valdina|valdinar|valdinea|valdinei|valdineia|valdineide|valdinete|valdiney|valdino|valdionor|valdir|valdira|valdiran|valdirene|valdireni|valdiria|valdison|valdite|valdiva|valdivan|valdivia|valdivina|valdivino|valdivio|valdiza|valdizia|valdnei|valdo|valdoir|valdomir|valdomira|valdomiro|valdson|valentim|valentin|valentina|valentine|valentino|valeria|valeriana|valeriano|valerio|valesca|valeska|valessa|valfredo|valfrido|valkiria|valma|valmar|valmi|valmir|valmira|valmiria|valmiro|valmor|valnei|valneide|valney|valnice|valnir|valquira|valquiria|valtair|valte|valteir|valtemir|valtencir|valtenir|valter|valternei|valto|valtuir|vamberto|vamir|vana|vanda|vandeilson|vandeir|vandelei|vandeleia|vander|vanderci|vanderlan|vanderlandia|vanderlane|vanderlania|vanderlea|vanderlei|vanderleia|vanderlene|vanderley|vanderli|vanderlice|vanderlina|vanderlino|vanderlucia|vanderlucio|vanderly|vandersom|vanderson|vandeson|vandete|vandilson|vandir|vandira|vando|vandre|vandreia|vandressa|vandson|vanduir|vanei|vaneide|vaner|vanesa|vanesca|vaneska|vanessa|vanete|vaneza|vangela|vani|vania|vanice|vaniele|vanieli|vanil|vanilce|vanilda|vanilde|vanildes|vanildo|vanilsa|vanilson|vanilton|vanilza|vanio|vanir|vanira|vanise|vanize|vanja|vantuil|vantuir|vanubia|vanusa|vanusia|vanussa|vanuza|vanuzia|varlei|vasco|vasti|vater|vctor|venancia|venancio|venceslau|veneranda|venicio|venicios|venicius|venilda|venilson|venilton|venina|vera|veraci|veraldo|veralice|veralucia|veranice|verediana|verena|verenice|vergilio|verginia|veridiana|veridiane|veridiano|verinaldo|verissimo|veroneide|veroni|veronica|veronice|veronilda|veronildo|verusca|veruska|vianei|vicenca|vicencia|vicente|vicenti|vicentina|vicenzo|victo|victor|victoria|victorio|vidal|vigilio|viginia|vilani|vilanir|vilda|vilma|vilmar|vilmara|vilmo|vilso|vilsom|vilson|vilton|vincius|vinicio|vinicios|vinicius|vinicus|viniius|violeta|virgilia|virgilina|virgilio|virginia|virginio|virgulino|virlene|virna|vita|vital|vitalina|vitalino|vito|vitor|vitoria|vitoriano|vitorina|vitorino|vitorio|viturino|vivalda|vivaldina|vivaldino|vivaldo|vivia|viviam|vivian|viviana|viviane|viviani|vivianne|vlademir|vladia|vladimir|vladmir|vlamir|volmar|volmir|volnei|volni|vonei|waderson|wadson|wagna|wagne|wagner|wagno|waguiner|walace|walaci|walas|walase|walasse|walber|walda|waldeci|waldecir|waldeir|waldemar|waldemir|waldemiro|waldenir|walder|waldete|waldinei|waldir|waldirene|waldivino|waldo|waldomiro|waldyr|waleria|walesca|waleska|walfredo|walisom|walison|walissom|walisson|walker|walkiria|wallace|wallacy|wallas|wallison|wallisson|wallyson|walmir|walmor|walquiria|walter|walyson|wanda|wander|wanderlan|wanderlei|wanderleia|wanderley|wanderli|wanderly|wandersom|wanderson|wandeson|wando|wandson|waner|wanessa|wania|wantuil|warlei|warlen|warley|warlison|washigton|washington|washinton|washiton|wasley|watila|watson|wdson|weber|weberson|webert|weberte|weberton|weder|wederson|wedison|wedja|wedna|wedson|weider|welber|welbert|welder|welen|welerson|weley|welida|welignton|weligton|welinghton|welingtom|welington|welintom|welinton|welio|welison|welisson|welita|welito|welitom|weliton|wellen|wellerson|wellignton|welligton|wellingtom|wellington|wellinton|wellison|wellisson|wellitom|welliton|welma|welson|weltom|welton|wemersom|wemerson|wendel|wendell|wendeo|wender|wenderson|wendeson|wendeu|wendson|wendy|wener|wenia|wenio|werica|werick|werik|werlei|werlen|werley|werlison|wermerson|wermeson|werner|werton|werverton|wesclei|wescley|wesilei|wesiley|wesla|weslaine|weslane|wesle|weslei|weslem|weslen|wesley|wesli|wesllei|wesllen|weslley|weslly|wesly|weverson|wevertom|weverton|widson|wigna|wilame|wilames|wilamis|wilan|wilas|wilber|wilder|wildes|wildson|wilgner|wilha|wilham|wilhan|wilhiam|wilhian|wili|wilia|wiliam|wilian|wiliana|wiliane|wilians|wilis|wilk|wilka|wilke|wilker|wilkson|will|willam|willame|willames|willamis|willams|willan|willas|willer|willi|willia|william|williams|willian|williana|williane|willians|willin|willis|willy|willyan|wilma|wilmar|wilquer|wilsa|wilso|wilsom|wilson|wilsson|wiltom|wilton|wilza|windson|winicius|winston|wislei|wisley|wison|witalo|wlademir|wladimir|wladmir|wlisses|wochiton|wolney|woshigton|woshington|woshinton|woshiton|woston|wuanderson|wudson|wueliton|wueslei|wuesley|wuilian|wuillian|wuilson|xaiane|xavier|xenia|xisto|yago|yam|yan|yana|yanca|yandra|yane|yanka|yann|yanna|yanne|yara|yasmi|yasmim|yasmin|yasmine|ycaro|yeda|ygor|yngrid|yohan|yohana|yohanna|yoko|yolanda|yonara|yone|yorrana|yoshiko|yoshio|ytalo|yudi|yure|yuri|yury|yves|yvone|yvonne|zacaria|zacarias|zaida|zaide|zaine|zaira|zanete|zaquel|zaqueu|zara|ze|zeca|zedequias|zeferina|zeferino|zeila|zelandia|zelha|zeli|zelia|zelina|zelinda|zelindo|zelio|zelir|zelita|zelito|zelma|zenaide|zenaldo|zeneida|zeneide|zeni|zenia|zenilda|zenilde|zenildo|zenilson|zenilton|zenir|zenira|zenita|zenite|zenith|zeno|zenobia|zenobio|zenon|zequias|zezinho|zezito|zico|zidane|zila|zilah|zilar|zilca|zilda|zildene|zildete|zildo|zileide|zilene|zilma|zilmar|zilmara|zilton|zita|zito|ziza|zoe|zoraia|zoraide|zorilda|zozimo|zuila|zuleica|zuleide|zuleika|zulene|zulma|zulmira|zuma|zumira";

  // src/listas.js
  var LISTAS = {
    animal: "abelha|abelha-europeia|abelha-rainha|abutre|acari|acar\xE1|acau\xE3|aguap\xE9|agulh\xE3o|albacora|albatroz|alce|alce-americano|alpaca|anaconda|anchova|andorinha|andorinh\xE3o|anhuma|anta|ant\xEDlope|ant\xEDlope-negro|anu|an\xEAmona|apaim|aracn\xEDdeo|aracu\xE3|araponga|arara|ararajuba|ararinha|arenque|ariranha|armadilho|arraia|asa-branca|asno|atum|avestruz|avoante|azulona|azul\xE3o|a\xE7or|babu\xEDno|bacalhau|bagre|bagre-africano|baiacu|baleia|baleia-azul|barata|barbeiro|barbo|barracuda|beija-flor|bem-te-vi|besouro|besouro-rinoceronte|betta|bezerro|bicho-da-seda|bicho-pau|bicho-pregui\xE7a|bicudinho|bicudo|bigu\xE1|bis\xE3o|bis\xE3o-americano|bode|bodi\xE3o|boi|bonito|borboleta|borboleta-monarca|borrachudo|boto|bugio|burro|b\xFAfalo|b\xFAtio|cabra|cabrito|cacatua|cachalote|cachorro|cachorro-do-mato|cachorro-vinagre|caititu|calango|camale\xE3o|camale\xE3o-pantera|camar\xE3o|cambaxirra|camelo|camelo-bactriano|camundongo|candiru|canguru|canguru-vermelho|can\xE1rio|capivara|caracar\xE1|caracol|caramujo|caranguejo|carapau|carcar\xE1|cardeal|cardeal-do-nordeste|carneiro|carpa|carrapato|cascavel|cascudo|castor|cavala|cavalo|cavalo-marinho|ca\xE7\xE3o|ca\xE7\xE3o-anjo|cegonha|centopeia|cervo|chacal|chapim|cherne|chimpanz\xE9|chinchila|chita|chupim|cigarra|cisne|coala|coati|cobra|cobra-cega|cobra-d'\xE1gua|codorna|coelho|coiote|coleirinha|colhereiro|condor|congro|coral|coral-verdadeira|corrupi\xE3o|coruja|corvina|corvo|cor\xE7a|crocodilo|cuco|cupim|cupim-de-montanha|curi\xF3|cutia|cu\xEDca|c\xE1gado|degu|diabo-da-tasm\xE2nia|dingo|dinossauro|doninha|dourado|dourado-do-mar|drag\xE3o-de-komodo|dromed\xE1rio|dugongo|d\xE1lmata|elefante|elefante-marinho|ema|enchova|enguia|escaravelho|escorpi\xE3o|esmerilh\xE3o|espada|espadarte|esperan\xE7a|esponja|esquilo|estorninho|estrela-do-mar|fais\xE3o|falc\xE3o|flamingo|foca|formiga|formiga-sa\xFAva|frango|frango-d'\xE1gua|fur\xE3o|fur\xE3o-dom\xE9stico|gafanhoto|gafanhoto-verde|gaivota|gaivot\xE3o|galinha|galinha-d'angola|galo|gamb\xE1|ganso|garibaldi|garoupa|garrincha|gar\xE7a|gato|gato-do-mato|gato-maracaj\xE1|gato-persa|gaturamo|gavi\xE3o|gavi\xE3o-real|gazela|gecko|gerbil|gib\xE3o|girafa|gnu|golfinho|gorila|gralha|gra\xFAna|grilo|guaiamum|guaivira|guariba|guar\xE1|guaxinim|guepardo|hamster|hamster-s\xEDrio|harpia|hidra|hiena|hipop\xF3tamo|iaque|iguana|iguana-verde|impala|inhambu|inhambu-choror\xF3|irara|jabiru|jabuti|jacar\xE9|jacu|jacupemba|jaguar|jaguarundi|jaguatirica|jandaia|jaraqui|jararaca|jararacu\xE7u|javali|ja\xE7an\xE3|ja\xF3|jegue|jiboia|joaninha|joaninha-de-sete-pintas|jo\xE3o-de-barro|jumenta|jumento|jumento-nordestino|jundi\xE1|jupar\xE1|juriti|juruva|kinkajou|kiwi|krill|lacraia|lagarta|lagartixa|lagarto|lagarto-tei\xFA|lagosta|lagostim|lambari|lambari-do-rabo-amarelo|lampreia|lebre|leit\xE3o|leopardo|lesma|le\xE3o|le\xE3o-marinho|lhama|lib\xE9lula|lince|linguado|lobo|lobo-cinzento|lobo-guar\xE1|lontra|louva-a-deus|lula|l\xEAmure|macaco|macaco-prego|main\xE1|maitaca|mamute|manatim|mandi|mandril|manjuba|maracan\xE3|maria-faceira|marimbondo|marimbondo-caboclo|mariposa|marisco|marmota|marreco|marrequinha|martim-pescador|matrinx\xE3|melro|mergulh\xE3o|merluza|mero|mexilh\xE3o|mico|mico-le\xE3o|minhoca|moc\xF3|morcego|moreia|morsa|mosca|mosca-varejeira|mosquito|mula|muriqui|musaranho|mutuca|mutum|mu\xE7um|mu\xE7urana|m\xE3o-pelada|naja|nambu|namorado|narval|niquim|ocapi|ocelote|olhete|on\xE7a|on\xE7a-pintada|orangotango|orangotango-de-born\xE9u|orca|ornitorrinco|ostra|ouri\xE7o|ouri\xE7o-cacheiro|ouri\xE7o-do-mar|ovelha|paca|pacam\xE3|pacu|pampo|panda|panda-vermelho|pangolim|pantera|pantera-negra|papa-capim|papagaio|papagaio-verdadeiro|pardal|pargo|pata|patativa|pato|pav\xE3o|pav\xE3ozinho|peixe|peixe-boi|peixe-boi-amaz\xF4nico|peixe-espada|peixe-palha\xE7o|pelicano|percevejo|percevejo-do-mato|perdiz|perereca|periquito|pernilongo|peru|pescada|piaba|piau|pica-pau|pinguim|pintado|pintassilgo|pinto|piolho|piramutaba|piranha|pirapitinga|pirarucu|pir\xE1|pitbull|polvo|pomba|pomba-rola|pombo|porco|porco-do-mato|porco-espinho|porquinho-da-\xEDndia|pregui\xE7a|pre\xE1|pulga|pulg\xE3o|puma|p\xE1ssaro|p\xF4nei|quati|queixada|quero-quero|quetzal|raposa|ratazana|rato|rato-do-mato|rena|rinoceronte|robalo|robalo-flecha|rola|rolinha|rouxinol|r\xE3|sabi\xE1|sabi\xE1-laranjeira|sabi\xE1-poca|sagui|sagui-de-tufo-branco|salamandra|salmonete|salm\xE3o|sanguessuga|sanha\xE7o|sanha\xE7u|sapo|saracura|sardinha|sa\xED|sa\xEDra|sa\xFAva|seriema|serpente|siri|siriema|soc\xF3|sororoca|sucuri|suiriri|suricato|surubim|surucucu|su\xE7uarana|tainha|tamandu\xE1|tamandu\xE1-bandeira|tamandu\xE1-mirim|tambaqui|tamboril|tanajura|tapir|tartaruga|tartaruga-marinha|tar\xE2ntula|tatu|tatu-bola|tatu-galinha|tatuzinho|tei\xFA|tesourinha|texugo|tico-tico|tico-tico-rei|tigre|til\xE1pia|tizil|tordo|toupeira|touro|tracaj\xE1|tra\xE7a|tra\xEDra|trinca-ferro|trit\xE3o|truta|tubar\xE3o|tucano|tucunar\xE9|tucunar\xE9-a\xE7u|tuim|tuinha|tuiui\xFA|uacari|uirapuru|unic\xF3rnio|urso|urso-panda|urso-pardo|urso-polar|urubu|urutau|vaca|vaga-lume|veado|veado-campeiro|verdelh\xE3o|vespa|vespa-mandarina|vieira|vira-lata|vison|viuvinha|v\xEDbora|wallaby|xar\xE1|xar\xE9u|xex\xE9u|yak|zang\xE3o|zebra|zebu|zorrilho|zorro|\xE1gua-viva|\xE1guia|\xE9gua|\xEDbis",
    fruta: "abacate|abacaxi|abacaxi-p\xE9rola|abiu|abric\xF3|abric\xF3-do-par\xE1|acerola|ameixa|ameixa-preta|amendoim|amora|amora-preta|am\xEAndoa|anan\xE1s|araticum|ara\xE7\xE1|ara\xE7\xE1-boi|atemoia|avel\xE3|a\xE7a\xED|baba\xE7u|bacaba|bacupari|bacuri|bacuripari|banana|banana-da-terra|banana-ma\xE7\xE3|banana-nanica|banana-ouro|banana-prata|baru|bergamota|birib\xE1|blueberry|buriti|buritirana|buti\xE1|cacau|cagaita|cajarana|caju|caj\xE1|caj\xE1-manga|cambuci|cambuc\xE1|camu-camu|caqui|carambola|carambola-doce|castanha|castanha-do-par\xE1|cereja|cereja-do-cerrado|cereja-do-rio|cidra|ciriguela|coco|coco-da-bahia|coco-verde|cranberry|cupua\xE7u|cupu\xED|cutite|damasco|dekopon|dend\xEA|duri\xE3o|emba\xFAba|feijoa|figo|figo-da-\xEDndia|framboesa|framboesa-negra|fruta-do-conde|fruta-p\xE3o|gabiroba|goiaba|goiaba-vermelha|gravat\xE1|graviola|groselha|grumixama|guabiroba|guapeva|guaran\xE1|ing\xE1|jabuticaba|jabuticaba-sabar\xE1|jaca|jambo|jambol\xE3o|jamel\xE3o|jaracati\xE1|jatob\xE1|jenipapo|jurubeba|ju\xE1|kinkan|kiwi|kumquat|laranja|laranja-bahia|laranja-lima|laranja-pera|lichia|lima|lim\xE3o|lim\xE3o-siciliano|lim\xE3o-taiti|longan|l\xFAcuma|maca\xFAba|mamey|mam\xE3o|mam\xE3o-papaia|mandacaru|manga|manga-palmer|manga-rosa|mangaba|mangaba-do-cerrado|mangost\xE3o|man\xE1|maracuj\xE1|maracuj\xE1-doce|marmelo|marolo|ma\xE7\xE3|melancia|mel\xE3o|mel\xE3o-cantalupo|mexerica|mirtilo|morango|morango-silvestre|murici|murta|nectarina|noni|noz|n\xEAspera|oiti|oliva|papaia|pequi|pequi\xE1|pera|pera-williams|physalis|pinha|pinh\xE3o|piqui\xE1|pistache|pitaia|pitanga|pitaya|pitaya-amarela|pitomba|pomelo|pupunha|pu\xE7\xE1|p\xEAra|p\xEAssego|quina|quiu\xED|rambut\xE3|rom\xE3|sapoti|sapucaia|seriguela|siriguela|sorva|tamarilho|tamarindo|tangerina|tangor|tapereb\xE1|toranja|tucum\xE3|t\xE2mara|ugli|umbu|umbu-caj\xE1|uva|uva-it\xE1lia|uva-passa|uva-rubi|uva-thompson|uvaia|xix\xE1|yuzu",
    planta: "abacateiro|ab\xF3bora|ac\xE1cia|agave|agri\xE3o|alecrim|alface|alfafa|alfavaca|alfazema|algod\xE3o|alho|aloe|aloe-vera|amendoeira|amor-perfeito|angico|ang\xE9lica|ant\xFArio|arauc\xE1ria|arnica|aroeira|arroz|arruda|avenca|azaleia|azevinho|a\xE7afr\xE3o|babosa|bambu|bananeira|baob\xE1|baunilha|beg\xF4nia|beldroega|beterraba|boldo|bonsai|brinco-de-princesa|brom\xE9lia|buganv\xEDlia|buxo|b\xE1lsamo|b\xE9tula|cacau|cacto|cafeeiro|caf\xE9|cajueiro|caliandra|cal\xEAndula|camomila|cam\xE9lia|cana|cana-de-a\xE7\xFAcar|canela|capim|capim-lim\xE3o|capuchinha|cardo|carqueja|carvalho|castanheira|cavalinha|cebola|cebolinha|cedro|cerejeira|chic\xF3ria|ch\xE1|cipreste|cip\xF3|coentro|copo-de-leite|coqueiro|cravo|cravo-de-defunto|cris\xE2ntemo|cr\xF3ton|c\xE1ctus|dente-de-le\xE3o|dormideira|dracena|d\xE1lia|endro|erva-cidreira|erva-doce|erva-mate|espada-de-s\xE3o-jorge|espinafre|estrag\xE3o|eucalipto|falsa-\xE9rica|feij\xE3o|feto|figueira|flamboyant|flor-de-lis|flor-de-l\xF3tus|funcho|gard\xEAnia|gengibre|ger\xE2nio|girassol|glad\xEDolo|glic\xEDnia|goiabeira|grama|guin\xE9|g\xE9rbera|hera|hibisco|hortel\xE3|hort\xEAnsia|imb\xE9|ip\xEA|ip\xEA-amarelo|ip\xEA-roxo|iris|jabuticabeira|jacarand\xE1|jasmim|jatob\xE1|jequitib\xE1|jiboia|junco|kalanchoe|lantana|laranjeira|lavanda|limoeiro|losna|louro|l\xEDrio|l\xEDrio-da-paz|l\xF3tus|macieira|magn\xF3lia|malva|mamoeiro|mamona|mandacaru|mandioca|mangueira|manjeric\xE3o|manjerona|maracujazeiro|margarida|maria-sem-vergonha|mastruz|melissa|menta|milho|mogno|moringa|mostarda|musgo|narciso|nogueira|n\xE3o-me-toques|oliveira|ora-pro-n\xF3bis|orqu\xEDdea|or\xE9gano|palmeira|papiro|pata-de-vaca|patchuli|pau-brasil|pau-ferro|peper\xF4mia|pereira|pet\xFAnia|pimenteira|pinheiro|pitangueira|poejo|primavera|quaresmeira|quiabo|rosa|roseira|r\xFAcula|salgueiro|salsa|samambaia|sempre-viva|sequoia|seringueira|sibipiruna|sorgo|suculenta|s\xE1lvia|s\xE2ndalo|tabaco|taioba|tamareira|tomilho|trevo|trigo|tulipa|t\xEDlia|umbuzeiro|urtiga|valeriana|videira|vinca|violeta|vit\xF3ria-r\xE9gia|xaxim|z\xEDnia|\xEDris",
    comida: "abar\xE1|abobrinha|ab\xF3bora|acaraj\xE9|ac\xE9m|agnolotti|aipim|alcatra|alfajor|aligot|alm\xF4ndega|amanteigado|ambrosia|angu|apfelstrudel|arroz|arroz-carreteiro|arroz-de-carreteiro|arroz-de-forno|arroz-de-pequi|arroz-doce|arroz-integral|assado|atum|a\xE7a\xED|a\xE7a\xED-na-tigela|bacalhau|bacalhoada|bacon|baguete|bai\xE3o|bai\xE3o-de-dois|banana-frita|barreado|batata|batata-frita|batata-palha|bauru|baur\xFA|beijinho|beiju|beirute|bem-casado|berinjela|beterraba|bife|bife-acebolado|bife-\xE0-milanesa|biscoito|bisteca|bob\xF3|bob\xF3-de-camar\xE3o|bolacha|bolinho|bolinho-de-bacalhau|bolinho-de-chuva|bolo|bolo-de-cenoura|bolo-de-chocolate|bolo-de-milho|bolo-de-rolo|bombom|brigadeiro|brigadeir\xE3o|brioche|broa|brownie|bruschetta|buchada|burrito|cachorro-quente|cachorr\xE3o|cajuzinho|caldeirada|caldo|caldo-de-cana|caldo-verde|camar\xE3o|camar\xE3o-na-moranga|canelone|canja|canjica|canjica-de-milho|canjiquinha|caponata|carne|carne-de-sol|carne-mo\xEDda|carne-seca|caruru|casquinha|cebola|cevada|ceviche|charuto|cheesecake|chester|chiclete|chimichurri|chocolate|churrasco|churrasquinho|churros|cocada|costela|costelinha|couscous|coxinha|cox\xE3o|cozido|creme-de-milho|crepe|croissant|croquete|cuca|cupcake|cupim|curau|cuscuz|cuscuz-nordestino|cuscuz-paulista|dadinho|damasco|dobradinha|doce|doce-de-ab\xF3bora|doce-de-leite|donut|dourado|empada|empad\xE3o|empanado|enroladinho|ervilha|escondidinho|esfiha|espaguete|espetinho|estrogonofe|fajita|falafel|farofa|feijoada|feij\xE3o|feij\xE3o-carioca|feij\xE3o-preto|feij\xE3o-tropeiro|fil\xE9|fil\xE9-mignon|fondue|fraldinha|frango|frango-assado|frango-xadrez|frango-\xE0-passarinho|fricass\xEA|fritada|frutos-do-mar|f\xEDgado|galeto|galinha-caipira|galinhada|gelatina|geleia|gema|gnocchi|goiabada|granola|gr\xE3o-de-bico|guacamole|guaran\xE1|guisado|hamb\xFArguer|hamb\xFArguer-artesanal|homus|hot-dog|hot-roll|inhame|iogurte|isca|jab\xE1|jambalaya|jardineira|jil\xF3|joelho|kafta|kani|kebab|ketchup|kibe|kinder|lagosta|lanche|lasanha|lasanha-bolonhesa|leite|leite-condensado|lentilha|lingui\xE7a|lombinho|lombo|lula|macarronada|macarr\xE3o|macaxeira|maionese|maminha|mandioca|mandioca-frita|mandioquinha|mani\xE7oba|manjar|manteiga|maria-mole|marmita|medalh\xE3o|merengue|mexid\xE3o|milho|milho-verde|mingau|miojo|misto-quente|mocot\xF3|moela|moqueca|mortadela|mousse|muffin|mungunz\xE1|muqueca|nachos|nega-maluca|nhoque|nuggets|olho-de-boi|olho-de-sogra|omelete|ovo|ovo-cozido|ovo-frito|paella|pamonha|panelada|panetone|panqueca|parmegiana|pastel|pastel-de-feira|pastel\xE3o|pato-no-tucupi|pat\xEA|pav\xEA|pa\xE7oca|peixada|peixe|peixe-frito|pernil|peru|picadinho|picanha|picol\xE9|pinh\xE3o|pipoca|pirulito|pir\xE3o|pizza|pizza-de-calabresa|polenta|polvo|presunto|pudim|pudim-de-leite|pururuca|pur\xEA|p\xE3o|p\xE3o-com-ovo|p\xE3o-de-mel|p\xE3o-de-queijo|p\xE3o-doce|p\xE3o-franc\xEAs|p\xE3o-na-chapa|p\xE9-de-galinha|p\xE9-de-moleque|quarteir\xE3o|quebra-queixo|queijada|queijo|quent\xE3o|quiabo|quibe|quibebe|quiche|quindim|quirera|rabada|rabanada|rapadura|ravi\xF3li|requeij\xE3o|ricota|risoto|rocambole|rosbife|rosca|sagu|salada|salame|salgadinho|salgado|salm\xE3o|salpic\xE3o|salsicha|sandu\xEDche|sarapatel|sardinha|sarrabulho|sashimi|sequilho|sonho|sopa|sopa-de-legumes|sorvete|strogonoff|sufl\xEA|sururu|sushi|suspiro|tabule|tacac\xE1|taco|tainha|tapioca|tapioca-de-coco|temaki|tempur\xE1|til\xE1pia|tiramisu|torrada|torresmo|torta|torta-alem\xE3|torta-de-lim\xE3o|tortilha|toucinho|tropeiro|tutu|tutu-de-feij\xE3o|uramaki|vaca-atolada|vatap\xE1|virado-\xE0-paulista|waffle|wrap|x-bacon|x-burguer|x-salada|x-tudo|xer\xE9m|xinxim|xis|yakisoba|zabaione",
    objeto: "abajur|abotoadura|abridor|acendedor|acolchoado|adaga|afiador|agenda|agulha|alfinete|alian\xE7a|alicate|almofada|alto-falante|ampulheta|ancinho|anel|antena|apagador|aparelho|apito|apontador|apostila|aquarela|aquecedor|aqu\xE1rio|arame|arco|arco-e-flecha|argola|arma|arm\xE1rio|arquivo|aspirador|assadeira|assento|atiradeira|avental|avi\xE3o-de-papel|azulejo|bacia|bacia-sanit\xE1ria|balan\xE7a|balan\xE7o|balde|baldinho|baleiro|bal\xE3o|banco|bandeira|bandeja|banheira|banqueta|baralho|barbante|barraca|barril|bast\xE3o|batedeira|bateria|batom|ba\xFA|bebedouro|bengala|ber\xE7o|bexiga|bicicleta|bin\xF3culo|biombo|bisnaga|bloco|bloqueador|bobina|bocal|boia|boia-salva-vidas|bola|bolsa|bolsinha|bomba|boneca|boneca-de-pano|boneco|bon\xE9|borracha|bota|botij\xE3o|bot\xE3o|bracelete|bra\xE7adeira|brinco|broche|bule|bumerangue|buzina|b\xEDblia|b\xFAssola|cabide|cabo|cachecol|cachimbo|cadeado|cadeira|cadeira-de-rodas|caderno|cafeteira|caixa|caixa-de-som|caixinha|caixote|calculadora|calend\xE1rio|calhama\xE7o|cal\xE7a|cal\xE7ado|cama|camisa|camiseta|caneca|caneta|canivete|cantil|canudinho|canudo|capa|capacete|capacho|carimbo|carregador|carrinho|carrinho-de-m\xE3o|cartaz|carteira|cartola|cartucho|casaco|casco|casti\xE7al|catraca|cavalete|cavalinho|ca\xE7arola|celular|cerca|cesta|cesto|chaira|chaleira|chapa|chap\xE9u|chave|chaveiro|chinelo|chocalho|chupa-chupa|chupeta|chuveiro|cimento|cinta|cinto|cinzeiro|ciranda|clipe|coador|cobertor|cofre|cola|colar|colch\xE3o|colher|colher-de-pau|compasso|computador|concha|console|controle|copinho|copo|corda|cord\xE3o|corneta|corrente|cortador|cortina|cotonete|cozinha|cuia|cuscuzeira|cuscuzeiro|cutelo|cu\xEDca|c\xE1lice|c\xE2mera|c\xE2mera-fotogr\xE1fica|dado|dardo|dedal|dentadura|desentupidor|desodorante|despertador|dicion\xE1rio|diploma|disco|dispenser|di\xE1rio|domin\xF3|drone|edredom|el\xE1stico|enceradeira|envelope|enxada|escada|escorredor|escova|escova-de-dente|escrivaninha|escumadeira|esfreg\xE3o|esmalte|espada|espanador|espelho|espeto|esponja|esp\xE1tula|esquadro|estante|esteira|estetosc\xF3pio|estilingue|estojo|etiqueta|extintor|faca|faixa|fantasia|faqueiro|farol|ferradura|ferramenta|ferro|fich\xE1rio|figurinha|filtro|fita|fivela|flanela|flauta|fl\xE2mula|fogareiro|fog\xE3o|folha|fone|fone-de-ouvido|forma|forminha|forno|fralda|frasco|freezer|frigideira|funil|furadeira|fuzil|f\xF3sforo|gaiola|gaita|gal\xE3o|gancho|gangorra|garfo|garrafa|garraf\xE3o|gaveta|geladeira|gibi|giz|globo|gorro|grade|grampeador|grampo|gravador|gravata|grelha|guarda-chuva|guarda-roupa|guarda-sol|guardanapo|guitarra|guizo|harpa|headset|hidrante|hidratante|holofote|h\xE9lice|impressora|instrumento|interfone|isqueiro|janela|jaqueta|jarra|jarro|jogo|jogo-de-cartas|joia|jornal|joystick|kit|kit-de-ferramentas|lancheira|lanterna|lapiseira|lata|len\xE7ol|leque|liquidificador|livro|lixa|lixeira|lona|lumin\xE1ria|luneta|lupa|lustre|luva|l\xE1pis|l\xE1pis-de-cor|l\xE2mina|l\xE2mpada|macac\xE3o|machado|mala|maleta|mamadeira|mangueira|mangueira-de-jardim|mang\xE1|manivela|manta|marca-texto|marcador|marionete|marreta|martelo|ma\xE7aneta|megafone|meia|meia-cal\xE7a|mesa|mesa-de-centro|metr\xF4nomo|micro-ondas|microfone|mob\xEDlia|mochila|modem|moeda|moedor|moldura|monitor|mosquiteiro|motosserra|mouse|m\xE1scara|m\xE3o-de-pil\xE3o|m\xFAsica|navalha|navalhete|nebulizador|notebook|novelo|od\xF4metro|orelh\xE3o|ovo-de-p\xE1scoa|painel|palheta|palito|pandeiro|panela|panela-de-press\xE3o|pantufa|papel|papel-higi\xEAnico|para-brisa|para-choque|parafuso|paraquedas|pasta|patinete|patins|pato-de-borracha|pedal|pedestal|pedra|pegador|pen-drive|peneira|pente|pente-fino|perfume|persiana|peteca|piano|pijama|pilha|pil\xE3o|pincel|pinico|pin\xE7a|pipa|pires|piscina|pi\xE3o|placa|pl\xE1stico|poltrona|pomada|porta|porta-joias|porta-l\xE1pis|porta-retrato|pote|prancha|prato|pregador|pregador-de-roupa|prego|prendedor|projetor|puff|pulseira|pulverizador|p\xE1|quadro|quadro-negro|quebra-cabe\xE7a|queijeira|quepe|quimono|radiador|raio-x|ralador|ralo|raquete|rastelo|rastreador|recipiente|rede|rede-de-pesca|refrigerador|regador|relic\xE1rio|rel\xF3gio|remo|rem\xE9dio|retroprojetor|revista|rev\xF3lver|roda|rodo|rolha|rolo|rolo-de-macarr\xE3o|roteador|roup\xE3o|r\xE1dio|r\xE1dio-rel\xF3gio|r\xE9gua|sabonete|saco|sacola|sacolinha|saia|saleiro|sambur\xE1|sand\xE1lia|sapato|secador|serra|serrote|sineta|sinete|sino|sirene|skate|smartphone|sof\xE1|sombreiro|sombrinha|sorveteira|spray|suporte|suti\xE3|tablet|tabuleiro|tacho|talher|tamanco|tambor|tampa|tanque|tapete|ta\xE7a|teclado|teclado-musical|telefone|telesc\xF3pio|televis\xE3o|telha|tenda|term\xF4metro|ter\xE7o|tesoura|tiara|tigela|tijolo|tinta|tinteiro|toalete|toalha|toca-discos|tocha|tomada|torneira|tornozeleira|torradeira|totem|travessa|travesseiro|trena|triturador|tri\xE2ngulo|trof\xE9u|trombone|trompete|tubo|tupperware|tv|t\xE1bua|t\xEAnis|ukulele|umidificador|uniforme|urna|ursinho|vaporizador|vareta|vasilha|vasinho|vaso|vassoura|vela|ventilador|vestido|videogame|vidro|violino|viol\xE3o|viseira|vitrola|walkie-talkie|xadrez|xampu|xilofone|xilogravura|x\xEDcara|zabumba|z\xEDper|\xE1lbum|\xE2ncora|\xEDm\xE3|\xF3culos|\xF3rg\xE3o",
    time: "ABC|Aimor\xE9|Ajax|Al Ahly|Al Hilal|Al Nassr|Alecrim|Altos|Alvinegro|Amazonas|Am\xE9rica|Am\xE9rica Mineiro|Am\xE9rica de Cali|Am\xE9rica de Natal|Am\xE9rica-RN|Anderlecht|An\xE1polis|Aparecidense|Arsenal|Aston Villa|Atalanta|Athletic|Athletic Bilbao|Athletico|Athletico Paranaense|Atl\xE9tico|Atl\xE9tico Cearense|Atl\xE9tico Goianiense|Atl\xE9tico Mineiro|Atl\xE9tico Nacional|Atl\xE9tico Paranaense|Atl\xE9tico de Madrid|Ava\xED|Azul\xE3o|Azuriz|A\xE7\xE3o|Bacalhau|Bahia|Bangu|Bara\xFAnas|Barcelona|Barcelona de Guayaquil|Basel|Bayern|Bayern de Munique|Benfica|Betis|Boa Esporte|Boavista|Boca Juniors|Bologna|Bordeaux|Borussia|Borussia Dortmund|Botafogo|Botafogo da Para\xEDba|Botafogo-PB|Botafogo-SP|Braga|Bragantino|Brasil de Pelotas|Brasiliense|Brentford|Brighton|Brusque|Bugre|CRB|CSA|CSKA|Caldense|Campinense|Carcar\xE1|Cascavel|Caxias|Cear\xE1|Ceil\xE2ndia|Celta|Celtic|Cerro Porte\xF1o|Chapecoense|Chelsea|Chivas|Cianorte|Club Brugge|Colo-Colo|Colorado|Comercial|Confian\xE7a|Corinthians|Coritiba|Coxa|Crici\xFAma|Cruz Azul|Cruzeiro|Crystal Palace|Cuiab\xE1|Democrata|Desportiva|Dortmund|Drag\xE3o|D\xEDnamo de Kiev|Eintracht Frankfurt|Esmeraldino|Espanyol|Esportivo|Estudiantes|Everton|Fast Clube|Fenerbah\xE7e|Ferrovi\xE1ria|Ferrovi\xE1rio|Feyenoord|Figueirense|Fiorentina|Flamengo|Floresta|Fluminense|Fog\xE3o|Fortaleza|Fulham|Furac\xE3o|Galatasaray|Galo|Galvez|Gal\xEDcia|Gama|Genoa|Getafe|Girona|Globo|Goi\xE1s|Granada|Gr\xEAmio|Guarani|Guarany de Sobral|Hamburgo|Herc\xEDlio Luz|Humait\xE1|Icasa|Iguatu|Imortal|Imperatriz|Independiente|Inter|Inter Miami|Inter de Mil\xE3o|Internacional|Interporto|Ipatinga|Itabaiana|Ituano|Jacar\xE9|Jacuipense|Joinville|Juventude|Juventus|LA Galaxy|LDU|Lagarto|Lan\xFAs|Lazio|Leeds|Leicester|Leipzig|Lens|Leverkusen|Le\xE3o|Libertad|Lille|Liverpool|Londrina|Lusa|Luverdense|Lyon|Macaca|Madureira|Mallorca|Manaus|Manchester City|Manchester United|Maracan\xE3|Marc\xEDlio Dias|Maring\xE1|Marseille|Mar\xEDlia|Massa Bruta|Meng\xE3o|Metropolitano|Milan|Millonarios|Mirassol|Mixto|Mogi Mirim|Monaco|Monterrey|Montpellier|Moto Club|Murici|Nacional|Nantes|Napoli|New York City|Newcastle|Nice|Noroeste|Nottingham Forest|Nova Igua\xE7u|Novo Hamburgo|Novorizontino|N\xE1utico|Oeste|Olaria|Olimpia|Olympiacos|Oper\xE1rio|Oper\xE1rio Ferrovi\xE1rio|Orlando City|Osasuna|PSG|PSV|Palmeiras|Pap\xE3o|Paran\xE1|Paris Saint-Germain|Parma|Parnahyba|Patrocinense|Paulista|Paysandu|Peixe|Pelotas|Pe\xF1arol|Ponte Preta|Porto|Portuguesa|Portuguesa Santista|Potiguar|Pouso Alegre|Princesa do Solim\xF5es|Pumas|Racing|Rangers|Raposa|Real Bras\xEDlia|Real Madrid|Real Noroeste|Real Sociedad|Red Bull Bragantino|Remo|Rennes|Retr\xF4|Rio Branco|River|River Plate|Roma|Ros\xE1rio Central|Rubro-Negro|Saint-\xC9tienne|Salzburg|Sampaio Corr\xEAa|Sampdoria|Santa Cruz|Santo Andr\xE9|Santos|Santos Laguna|Schalke|Seattle Sounders|Sergipe|Sevilla|Shakhtar|Sousa|Southampton|Spartak|Sport|Sport Recife|Sporting|Stuttgart|Sunderland|S\xE3o Bento|S\xE3o Caetano|S\xE3o Jos\xE9|S\xE3o Luiz|S\xE3o Paulo|S\xE3o Raimundo|Talleres|Tigre|Tigres|Tim\xE3o|Tocantin\xF3polis|Tombense|Torino|Toronto|Tottenham|Toulouse|Trem|Treze|Tricolor|Tuna Luso|Tupi|Uberaba|Uberl\xE2ndia|Udinese|Universidad de Chile|Valencia|Vasco|Vasco da Gama|Velez|Velo Clube|Verd\xE3o|Vila Nova|Villa Nova|Villarreal|Vit\xF3ria|Vit\xF3ria de Guimar\xE3es|Volta Redonda|Vov\xF4|Voz\xE3o|V\xE9lez Sarsfield|Werder Bremen|West Ham|Wolfsburg|Wolverhampton|XV de Ja\xFA|XV de Piracicaba|Xavante|Ypiranga|Ypiranga de Erechim|Zamalek|Zenit|\xC1gua Santa",
    cidade: "Abadia de Goi\xE1s|Abadia dos Dourados|Abadi\xE2nia|Abaetetuba|Abaet\xE9|Abaiara|Abar\xE9|Abati\xE1|Aba\xEDra|Abdon Batista|Abel Figueiredo|Abelardo Luz|Abre Campo|Abreu e Lima|Abreul\xE2ndia|Acaiaca|Acajutiba|Acarape|Acara\xFA|Acari|Acar\xE1|Acau\xE3|Acegu\xE1|Acopiara|Acorizal|Acrel\xE2ndia|Acre\xFAna|Adamantina|Adel\xE2ndia|Adolfo|Adrian\xF3polis|Adustina|Afogados da Ingazeira|Afonso Bezerra|Afonso Cl\xE1udio|Afonso Cunha|Afr\xE2nio|Afu\xE1|Agrestina|Agricol\xE2ndia|Agrol\xE2ndia|Agron\xF4mica|Aguanil|Agua\xED|Agudo|Agudos|Agudos do Sul|Aguiar|Aguiarn\xF3polis|Aimor\xE9s|Aiquara|Aiuaba|Aiuruoca|Ajuricaba|Alagoa|Alagoa Grande|Alagoa Nova|Alagoinha|Alagoinha do Piau\xED|Alagoinhas|Alambari|Albertina|Alcantil|Alcin\xF3polis|Alcoba\xE7a|Alc\xE2ntara|Alc\xE2ntaras|Aldeias Altas|Alecrim|Alegre|Alegrete|Alegrete do Piau\xED|Alegria|Alenquer|Alexandria|Alex\xE2nia|Alfenas|Alfredo Chaves|Alfredo Marcondes|Alfredo Vasconcelos|Alfredo Wagner|Algod\xE3o de Janda\xEDra|Alhandra|Alian\xE7a|Alian\xE7a do Tocantins|Almadina|Almas|Almeirim|Almenara|Almino Afonso|Almirante Tamandar\xE9|Almirante Tamandar\xE9 do Sul|Alo\xE2ndia|Alpercata|Alpestre|Alpin\xF3polis|Alta Floresta|Alta Floresta D'Oeste|Altair|Altamira|Altamira do Maranh\xE3o|Altamira do Paran\xE1|Altaneira|Alterosa|Altinho|Altin\xF3polis|Alto Alegre|Alto Alegre do Maranh\xE3o|Alto Alegre do Pindar\xE9|Alto Alegre dos Parecis|Alto Araguaia|Alto Bela Vista|Alto Boa Vista|Alto Capara\xF3|Alto Feliz|Alto Gar\xE7as|Alto Horizonte|Alto Jequitib\xE1|Alto Long\xE1|Alto Paraguai|Alto Paran\xE1|Alto Para\xEDso|Alto Para\xEDso de Goi\xE1s|Alto Parna\xEDba|Alto Piquiri|Alto Rio Doce|Alto Rio Novo|Alto Santo|Alto Taquari|Alto do Rodrigues|Altos|Alt\xF4nia|Alum\xEDnio|Alvarenga|Alvar\xE3es|Alvinl\xE2ndia|Alvin\xF3polis|Alvorada|Alvorada D'Oeste|Alvorada de Minas|Alvorada do Gurgu\xE9ia|Alvorada do Norte|Alvorada do Sul|Al\xE9m Para\xEDba|Amajari|Amambai|Amapor\xE3|Amap\xE1|Amap\xE1 do Maranh\xE3o|Amaraji|Amaral Ferrador|Amaralina|Amarante|Amarante do Maranh\xE3o|Amargosa|Amatur\xE1|Americana|Americano do Brasil|Ametista do Sul|Amontada|Amorin\xF3polis|Amparo|Amparo de S\xE3o Francisco|Amparo do Serra|Amp\xE9re|Am\xE9lia Rodrigues|Am\xE9rica Dourada|Am\xE9rico Brasiliense|Am\xE9rico de Campos|Anadia|Anag\xE9|Anahy|Anajatuba|Anaj\xE1s|Anal\xE2ndia|Anam\xE3|Ananindeua|Anan\xE1s|Anapu|Anapurus|Anast\xE1cio|Anauril\xE2ndia|Anchieta|Andara\xED|Andir\xE1|Andorinha|Andradas|Andradina|Andrel\xE2ndia|Andr\xE9 da Rocha|Angatuba|Angelim|Angelina|Angel\xE2ndia|Angical|Angical do Piau\xED|Angico|Angicos|Angra dos Reis|Anguera|Ang\xE9lica|Anhanguera|Anhembi|Anhumas|Anicuns|Anita Garibaldi|Anit\xE1polis|Anori|Anta Gorda|Antas|Antonina|Antonina do Norte|Ant\xF4nio Almeida|Ant\xF4nio Cardoso|Ant\xF4nio Carlos|Ant\xF4nio Dias|Ant\xF4nio Gon\xE7alves|Ant\xF4nio Jo\xE3o|Ant\xF4nio Martins|Ant\xF4nio Olinto|Ant\xF4nio Prado|Ant\xF4nio Prado de Minas|An\xE1polis|An\xEDsio de Abreu|Aparecida|Aparecida d'Oeste|Aparecida de Goi\xE2nia|Aparecida do Rio Doce|Aparecida do Rio Negro|Aparecida do Taboado|Aperib\xE9|Apiac\xE1|Apiac\xE1s|Apia\xED|Apicum-A\xE7u|Api\xFAna|Apodi|Apor\xE1|Apor\xE9|Apuarema|Apucarana|Apuiar\xE9s|Apu\xED|Aquidab\xE3|Aquidauana|Aquiraz|Arabut\xE3|Aracaju|Aracati|Aracatu|Araci|Aracitaba|Aracoiaba|Aracruz|Aragar\xE7as|Aragoi\xE2nia|Aragominas|Araguacema|Araguaiana|Araguainha|Araguan\xE3|Araguapaz|Araguari|Araguatins|Aragua\xE7u|Aragua\xEDna|Araioses|Aral Moreira|Aramari|Arambar\xE9|Arame|Aramina|Arandu|Arantina|Arape\xED|Arapiraca|Arapoema|Araponga|Arapongas|Arapor\xE3|Arapoti|Araputanga|Arapu\xE1|Arapu\xE3|Araquari|Arara|Ararangu\xE1|Araraquara|Araras|Ararend\xE1|Arari|Araric\xE1|Araripe|Araripina|Araruama|Araruna|Arataca|Aratiba|Aratuba|Aratu\xEDpe|Arauc\xE1ria|Arau\xE1|Arax\xE1|Ara\xE7agi|Ara\xE7ariguama|Ara\xE7as|Ara\xE7atuba|Ara\xE7a\xED|Ara\xE7oiaba|Ara\xE7oiaba da Serra|Ara\xE7u|Ara\xE7ua\xED|Ara\xFAjos|Arceburgo|Arco-\xCDris|Arcos|Arcoverde|Areado|Areal|Arealva|Areia|Areia Branca|Areia de Bara\xFAnas|Areial|Areias|Arei\xF3polis|Aren\xE1polis|Aren\xF3polis|Argirita|Aricanduva|Arinos|Aripuan\xE3|Ariquemes|Ariranha|Ariranha do Iva\xED|Armaz\xE9m|Arma\xE7\xE3o dos B\xFAzios|Arneiroz|Aroazes|Aroeiras|Aroeiras do Itaim|Arraial|Arraial do Cabo|Arraias|Arroio Grande|Arroio Trinta|Arroio do Meio|Arroio do Padre|Arroio do Sal|Arroio do Tigre|Arroio dos Ratos|Artur Nogueira|Aruan\xE3|Aruj\xE1|Arvoredo|Arvorezinha|Ar\xEAs|Ascurra|Asp\xE1sia|Assar\xE9|Assa\xED|Assis|Assis Brasil|Assis Chateaubriand|Assun\xE7\xE3o|Assun\xE7\xE3o do Piau\xED|Astolfo Dutra|Astorga|Atalaia|Atalaia do Norte|Atalanta|Atal\xE9ia|Atibaia|Atilio Vivacqua|Augustin\xF3polis|Augusto Corr\xEAa|Augusto Pestana|Augusto Severo (Campo Grande)|Augusto de Lima|Aurelino Leal|Auriflama|Auril\xE2ndia|Aurora|Aurora do Par\xE1|Aurora do Tocantins|Autazes|Avanhandava|Avar\xE9|Ava\xED|Aveiro|Avelino Lopes|Avelin\xF3polis|Axix\xE1|Axix\xE1 do Tocantins|A\xE7ail\xE2ndia|A\xE7u|A\xE7ucena|Baba\xE7ul\xE2ndia|Bacabal|Bacabeira|Bacuri|Bacurituba|Bady Bassitt|Baependi|Bagre|Bag\xE9|Baian\xF3polis|Baixa Grande|Baixa Grande do Ribeiro|Baixio|Baixo Guandu|Bai\xE3o|Balbinos|Baldim|Baliza|Balne\xE1rio Arroio do Silva|Balne\xE1rio Barra do Sul|Balne\xE1rio Cambori\xFA|Balne\xE1rio Gaivota|Balne\xE1rio Pinhal|Balne\xE1rio Pi\xE7arras|Balne\xE1rio Rinc\xE3o|Balsa Nova|Balsas|Bambu\xED|Banabui\xFA|Bananal|Bananeiras|Bandeira|Bandeira do Sul|Bandeirante|Bandeirantes|Bandeirantes do Tocantins|Bannach|Banza\xEA|Bara\xFAna|Barbacena|Barbalha|Barbosa|Barbosa Ferraz|Barcarena|Barcelona|Barcelos|Bariri|Barra|Barra Bonita|Barra D'Alc\xE2ntara|Barra Funda|Barra Longa|Barra Mansa|Barra Velha|Barra da Estiva|Barra de Guabiraba|Barra de Santa Rosa|Barra de Santana|Barra de Santo Ant\xF4nio|Barra de S\xE3o Francisco|Barra de S\xE3o Miguel|Barra do Bugres|Barra do Chap\xE9u|Barra do Cho\xE7a|Barra do Corda|Barra do Gar\xE7as|Barra do Guarita|Barra do Jacar\xE9|Barra do Mendes|Barra do Ouro|Barra do Pira\xED|Barra do Quara\xED|Barra do Ribeiro|Barra do Rio Azul|Barra do Rocha|Barra do Turvo|Barra dos Coqueiros|Barrac\xE3o|Barras|Barreira|Barreiras|Barreiras do Piau\xED|Barreirinha|Barreirinhas|Barreiros|Barretos|Barrinha|Barro|Barro Alto|Barro Duro|Barro Preto|Barrocas|Barrol\xE2ndia|Barroquinha|Barros Cassal|Barroso|Barueri|Bar\xE3o|Bar\xE3o de Antonina|Bar\xE3o de Cocais|Bar\xE3o de Cotegipe|Bar\xE3o de Graja\xFA|Bar\xE3o de Melga\xE7o|Bar\xE3o de Monte Alto|Bar\xE3o do Triunfo|Bastos|Bataguassu|Batalha|Batatais|Bataypor\xE3|Baturit\xE9|Bauru|Bayeux|Ba\xEDa Formosa|Ba\xEDa da Trai\xE7\xE3o|Bebedouro|Beberibe|Bela Cruz|Bela Vista|Bela Vista da Caroba|Bela Vista de Goi\xE1s|Bela Vista de Minas|Bela Vista do Maranh\xE3o|Bela Vista do Para\xEDso|Bela Vista do Piau\xED|Bela Vista do Toldo|Belford Roxo|Belmiro Braga|Belmonte|Belo Campo|Belo Horizonte|Belo Jardim|Belo Monte|Belo Oriente|Belo Vale|Belterra|Bel\xE1gua|Bel\xE9m|Bel\xE9m de Maria|Bel\xE9m do Brejo do Cruz|Bel\xE9m do Piau\xED|Bel\xE9m do S\xE3o Francisco|Beneditinos|Benedito Leite|Benedito Novo|Benevides|Benjamin Constant|Benjamin Constant do Sul|Bento Fernandes|Bento Gon\xE7alves|Bento de Abreu|Bequim\xE3o|Berilo|Berizal|Bernardino Batista|Bernardino de Campos|Bernardo Say\xE3o|Bernardo do Mearim|Bertioga|Bertol\xEDnia|Bert\xF3polis|Beruri|Betim|Bet\xE2nia|Bet\xE2nia do Piau\xED|Bezerros|Bias Fortes|Bicas|Bigua\xE7u|Bilac|Biquinhas|Birigui|Biritiba-Mirim|Biritinga|Bituruna|Blumenau|Boa Esperan\xE7a|Boa Esperan\xE7a do Igua\xE7u|Boa Esperan\xE7a do Norte|Boa Esperan\xE7a do Sul|Boa Hora|Boa Nova|Boa Ventura|Boa Ventura de S\xE3o Roque|Boa Viagem|Boa Vista|Boa Vista da Aparecida|Boa Vista das Miss\xF5es|Boa Vista do Buric\xE1|Boa Vista do Cadeado|Boa Vista do Gurupi|Boa Vista do Incra|Boa Vista do Ramos|Boa Vista do Sul|Boa Vista do Tupim|Boca da Mata|Boca do Acre|Bocaina|Bocaina de Minas|Bocaina do Sul|Bocai\xFAva|Bocai\xFAva do Sul|Bodoc\xF3|Bodoquena|Bod\xF3|Bofete|Boituva|Bom Conselho|Bom Despacho|Bom Jardim|Bom Jardim da Serra|Bom Jardim de Goi\xE1s|Bom Jardim de Minas|Bom Jesus|Bom Jesus da Lapa|Bom Jesus da Penha|Bom Jesus da Serra|Bom Jesus das Selvas|Bom Jesus de Goi\xE1s|Bom Jesus do Amparo|Bom Jesus do Araguaia|Bom Jesus do Galho|Bom Jesus do Itabapoana|Bom Jesus do Norte|Bom Jesus do Oeste|Bom Jesus do Sul|Bom Jesus do Tocantins|Bom Jesus dos Perd\xF5es|Bom Lugar|Bom Princ\xEDpio|Bom Princ\xEDpio do Piau\xED|Bom Progresso|Bom Repouso|Bom Retiro|Bom Retiro do Sul|Bom Sucesso|Bom Sucesso de Itarar\xE9|Bom Sucesso do Sul|Bombinhas|Bonfim|Bonfim do Piau\xED|Bonfin\xF3polis|Bonfin\xF3polis de Minas|Boninal|Bonito|Bonito de Minas|Bonito de Santa F\xE9|Bon\xF3polis|Boqueir\xE3o|Boqueir\xE3o do Le\xE3o|Boqueir\xE3o do Piau\xED|Boquim|Boquira|Borac\xE9ia|Borba|Borborema|Borda da Mata|Borebi|Borraz\xF3polis|Bor\xE1|Bossoroca|Botelhos|Botucatu|Botumirim|Botupor\xE3|Botuver\xE1|Bozano|Braga|Braganey|Bragan\xE7a|Bragan\xE7a Paulista|Branquinha|Brasil Novo|Brasileira|Brasil\xE2ndia|Brasil\xE2ndia de Minas|Brasil\xE2ndia do Sul|Brasil\xE2ndia do Tocantins|Brasil\xE9ia|Brasnorte|Bras\xEDlia|Bras\xEDlia de Minas|Brazabrantes|Braz\xF3polis|Bra\xE7o do Norte|Bra\xE7o do Trombudo|Bra\xFAna|Bra\xFAnas|Brejetuba|Brejinho|Brejinho de Nazar\xE9|Brejo|Brejo Alegre|Brejo Grande|Brejo Grande do Araguaia|Brejo Santo|Brejo da Madre de Deus|Brejo de Areia|Brejo do Cruz|Brejo do Piau\xED|Brejo dos Santos|Brejol\xE2ndia|Brej\xE3o|Brej\xF5es|Breu Branco|Breves|Brit\xE2nia|Brochier|Brodowski|Brotas|Brotas de Maca\xFAbas|Brumadinho|Brumado|Brun\xF3polis|Brusque|Br\xE1s Pires|Bueno Brand\xE3o|Buenos Aires|Buen\xF3polis|Buerarema|Bugre|Bujari|Bujaru|Buri|Buritama|Buriti|Buriti Alegre|Buriti Bravo|Buriti de Goi\xE1s|Buriti do Tocantins|Buriti dos Lopes|Buriti dos Montes|Buriticupu|Buritin\xF3polis|Buritirama|Buritirana|Buritis|Buritizal|Buritizeiro|Buti\xE1|Bu\xEDque|B\xE1lsamo|Caapiranga|Caapor\xE3|Caarap\xF3|Caatiba|Cabaceiras|Cabaceiras do Paragua\xE7u|Cabeceira Grande|Cabeceiras|Cabeceiras do Piau\xED|Cabedelo|Cabixi|Cabo Frio|Cabo Verde|Cabo de Santo Agostinho|Cabre\xFAva|Cabrob\xF3|Cabr\xE1lia Paulista|Cacaul\xE2ndia|Cacequi|Cachoeira|Cachoeira Alta|Cachoeira Dourada|Cachoeira Grande|Cachoeira Paulista|Cachoeira da Prata|Cachoeira de Goi\xE1s|Cachoeira de Minas|Cachoeira de Paje\xFA|Cachoeira do Arari|Cachoeira do Piri\xE1|Cachoeira do Sul|Cachoeira dos \xCDndios|Cachoeiras de Macacu|Cachoeirinha|Cachoeiro de Itapemirim|Cacimba de Areia|Cacimba de Dentro|Cacimbas|Cacimbinhas|Cacique Doble|Cacoal|Caconde|Cacul\xE9|Caetanos|Caetan\xF3polis|Caetit\xE9|Caet\xE9|Caet\xE9s|Cafarnaum|Cafeara|Cafel\xE2ndia|Cafezal do Sul|Caiabu|Caiana|Caiap\xF4nia|Caibat\xE9|Caibi|Caic\xF3|Caieiras|Cairu|Caiu\xE1|Cai\xE7ara|Cai\xE7ara do Norte|Cai\xE7ara do Rio do Vento|Cajamar|Cajapi\xF3|Cajari|Cajati|Cajazeiras|Cajazeiras do Piau\xED|Cajazeirinhas|Cajobi|Cajueiro|Cajueiro da Praia|Cajuri|Cajuru|Caldas|Caldas Brand\xE3o|Caldas Novas|Caldazinha|Caldeir\xE3o Grande|Caldeir\xE3o Grande do Piau\xED|Calif\xF3rnia|Calmon|Calumbi|Cal\xE7ado|Cal\xE7oene|Camacan|Camacho|Camala\xFA|Camamu|Camanducaia|Camapu\xE3|Camaqu\xE3|Camaragibe|Camargo|Cama\xE7ari|Cambar\xE1|Cambar\xE1 do Sul|Cambira|Cambori\xFA|Cambuci|Cambuquira|Cambu\xED|Camb\xE9|Camet\xE1|Camocim|Camocim de S\xE3o F\xE9lix|Campanha|Campan\xE1rio|Campestre|Campestre da Serra|Campestre de Goi\xE1s|Campestre do Maranh\xE3o|Campina Grande|Campina Grande do Sul|Campina Verde|Campina da Lagoa|Campina das Miss\xF5es|Campina do Monte Alegre|Campina do Sim\xE3o|Campinas|Campinas do Piau\xED|Campinas do Sul|Campina\xE7u|Campinorte|Campin\xE1polis|Campo Alegre|Campo Alegre de Goi\xE1s|Campo Alegre de Lourdes|Campo Alegre do Fidalgo|Campo Azul|Campo Belo|Campo Belo do Sul|Campo Bom|Campo Bonito|Campo Er\xEA|Campo Florido|Campo Formoso|Campo Grande|Campo Grande do Piau\xED|Campo Largo|Campo Largo do Piau\xED|Campo Limpo Paulista|Campo Limpo de Goi\xE1s|Campo Magro|Campo Maior|Campo Mour\xE3o|Campo Novo|Campo Novo de Rond\xF4nia|Campo Novo do Parecis|Campo Redondo|Campo Verde|Campo do Brito|Campo do Meio|Campo do Tenente|Campos Altos|Campos Belos|Campos Borges|Campos Gerais|Campos Lindos|Campos Novos|Campos Novos Paulista|Campos Sales|Campos Verdes|Campos de J\xFAlio|Campos do Jord\xE3o|Campos dos Goytacazes|Camutanga|Cana Verde|Canabrava do Norte|Canan\xE9ia|Canapi|Canarana|Canas|Canavieira|Canavieiras|Cana\xE3|Cana\xE3 dos Caraj\xE1s|Candeal|Candeias|Candeias do Jamari|Candel\xE1ria|Candiba|Candiota|Cand\xF3i|Canela|Canelinha|Canguaretama|Cangu\xE7u|Canhoba|Canhotinho|Canind\xE9|Canind\xE9 de S\xE3o Francisco|Canitar|Canoas|Canoinhas|Cansan\xE7\xE3o|Cantagalo|Cantanhede|Canto do Buriti|Cant\xE1|Canudos|Canudos do Vale|Canutama|Can\xE1polis|Capanema|Capara\xF3|Capela|Capela Nova|Capela de Santana|Capela do Alto|Capela do Alto Alegre|Capelinha|Capetinga|Capim|Capim Branco|Capim Grosso|Capinzal|Capinzal do Norte|Capin\xF3polis|Capistrano|Capit\xE3o|Capit\xE3o Andrade|Capit\xE3o En\xE9as|Capit\xE3o Gerv\xE1sio Oliveira|Capit\xE3o Le\xF4nidas Marques|Capit\xE3o Po\xE7o|Capit\xE3o de Campos|Capit\xF3lio|Capivari|Capivari de Baixo|Capivari do Sul|Capixaba|Capoeiras|Caputira|Cap\xE3o Alto|Cap\xE3o Bonito|Cap\xE3o Bonito do Sul|Cap\xE3o da Canoa|Cap\xE3o do Cip\xF3|Cap\xE3o do Le\xE3o|Caracara\xED|Caracol|Caraguatatuba|Carambe\xED|Carana\xEDba|Caranda\xED|Carangola|Carapebus|Carapicu\xEDba|Caratinga|Carauari|Caravelas|Carazinho|Cara\xE1|Cara\xED|Cara\xEDbas|Cara\xFAbas|Cara\xFAbas do Piau\xED|Carbonita|Cardeal da Silva|Cardoso|Cardoso Moreira|Carea\xE7u|Careiro|Careiro da V\xE1rzea|Cariacica|Caridade|Caridade do Piau\xED|Carinhanha|Carira|Cariri do Tocantins|Cariria\xE7u|Carir\xE9|Cari\xFAs|Carlinda|Carlos Barbosa|Carlos Chagas|Carlos Gomes|Carl\xF3polis|Carmo|Carmo da Cachoeira|Carmo da Mata|Carmo de Minas|Carmo do Cajuru|Carmo do Parana\xEDba|Carmo do Rio Claro|Carmo do Rio Verde|Carmol\xE2ndia|Carm\xE9sia|Carm\xF3polis|Carm\xF3polis de Minas|Carnaubais|Carnaubal|Carnaubeira da Penha|Carna\xEDba|Carna\xFAba dos Dantas|Carneirinho|Carneiros|Caroebe|Carolina|Carpina|Carrancas|Carrapateira|Carrasco Bonito|Caruaru|Carutapera|Carvalhos|Carvalh\xF3polis|Casa Branca|Casa Grande|Casa Nova|Casca|Cascalho Rico|Cascavel|Caseara|Caseiros|Casimiro de Abreu|Casinhas|Casserengue|Cassil\xE2ndia|Castanhal|Castanheira|Castanheiras|Castelo|Castelo do Piau\xED|Castel\xE2ndia|Castilho|Castro|Castro Alves|Cataguases|Catal\xE3o|Catanduva|Catanduvas|Catarina|Catas Altas|Catas Altas da Noruega|Catende|Catigu\xE1|Catingueira|Catol\xE2ndia|Catol\xE9 do Rocha|Catu|Catuji|Catunda|Caturama|Catura\xED|Caturit\xE9|Catuti|Catu\xEDpe|Caucaia|Cavalcante|Caxambu|Caxambu do Sul|Caxias|Caxias do Sul|Caxing\xF3|Ca\xE7ador|Ca\xE7apava|Ca\xE7apava do Sul|Ca\xE7u|Ca\xE9m|Cear\xE1-Mirim|Cedral|Cedro|Cedro de S\xE3o Jo\xE3o|Cedro do Abaet\xE9|Celso Ramos|Centen\xE1rio|Centen\xE1rio do Sul|Central|Central de Minas|Central do Maranh\xE3o|Centralina|Centro Novo do Maranh\xE3o|Centro do Guilherme|Cerejeiras|Ceres|Cerqueira C\xE9sar|Cerquilho|Cerrito|Cerro Azul|Cerro Branco|Cerro Cor\xE1|Cerro Grande|Cerro Grande do Sul|Cerro Largo|Cerro Negro|Ces\xE1rio Lange|Cezarina|Chal\xE9|Chapada|Chapada Ga\xFAcha|Chapada da Natividade|Chapada de Areia|Chapada do Norte|Chapada dos Guimar\xE3es|Chapadinha|Chapad\xE3o do C\xE9u|Chapad\xE3o do Lageado|Chapad\xE3o do Sul|Chapec\xF3|Charqueada|Charqueadas|Charrua|Chaval|Chavantes|Chaves|Chiador|Chiapetta|Chopinzinho|Chorozinho|Chorroch\xF3|Chor\xF3|Chupinguaia|Chuvisca|Chu\xED|Ch\xE1cara|Ch\xE3 Grande|Ch\xE3 Preta|Ch\xE3 de Alegria|Cianorte|Cidade Ga\xFAcha|Cidade Ocidental|Cidel\xE2ndia|Cidreira|Cipot\xE2nea|Cip\xF3|Cir\xEDaco|Claraval|Claro dos Po\xE7\xF5es|Clementina|Clevel\xE2ndia|Cl\xE1udia|Cl\xE1udio|Coaraci|Coari|Cocal|Cocal de Telha|Cocal do Sul|Cocal dos Alves|Cocalinho|Cocalzinho de Goi\xE1s|Cocos|Codaj\xE1s|Cod\xF3|Coelho Neto|Coimbra|Coit\xE9 do N\xF3ia|Coivaras|Colares|Colatina|Colina|Colinas|Colinas do Sul|Colinas do Tocantins|Colm\xE9ia|Colniza|Colombo|Colorado|Colorado do Oeste|Coluna|Col\xEDder|Col\xF4mbia|Col\xF4nia Leopoldina|Col\xF4nia do Gurgu\xE9ia|Col\xF4nia do Piau\xED|Combinado|Comendador Gomes|Comendador Levy Gasparian|Comercinho|Comodoro|Concei\xE7\xE3o|Concei\xE7\xE3o da Aparecida|Concei\xE7\xE3o da Barra|Concei\xE7\xE3o da Barra de Minas|Concei\xE7\xE3o da Feira|Concei\xE7\xE3o das Alagoas|Concei\xE7\xE3o das Pedras|Concei\xE7\xE3o de Ipanema|Concei\xE7\xE3o de Macabu|Concei\xE7\xE3o do Almeida|Concei\xE7\xE3o do Araguaia|Concei\xE7\xE3o do Canind\xE9|Concei\xE7\xE3o do Castelo|Concei\xE7\xE3o do Coit\xE9|Concei\xE7\xE3o do Jacu\xEDpe|Concei\xE7\xE3o do Lago-A\xE7u|Concei\xE7\xE3o do Mato Dentro|Concei\xE7\xE3o do Par\xE1|Concei\xE7\xE3o do Rio Verde|Concei\xE7\xE3o do Tocantins|Concei\xE7\xE3o dos Ouros|Conchal|Conchas|Conc\xF3rdia|Conc\xF3rdia do Par\xE1|Condado|Conde|Conde\xFAba|Condor|Confins|Confresa|Congo|Congonhal|Congonhas|Congonhas do Norte|Congonhinhas|Conquista|Conquista D'Oeste|Conselheiro Lafaiete|Conselheiro Mairinck|Conselheiro Pena|Consola\xE7\xE3o|Constantina|Contagem|Contenda|Contendas do Sincor\xE1|Coqueiral|Coqueiro Baixo|Coqueiro Seco|Coqueiros do Sul|Cora\xE7\xE3o de Jesus|Cora\xE7\xE3o de Maria|Corb\xE9lia|Cordeiro|Cordeiros|Cordeir\xF3polis|Cordilheira Alta|Cordisburgo|Cordisl\xE2ndia|Corea\xFA|Coremas|Corguinho|Coribe|Corinto|Corn\xE9lio Proc\xF3pio|Coroaci|Coroados|Coroat\xE1|Coromandel|Coronel Barros|Coronel Bicaco|Coronel Domingos Soares|Coronel Ezequiel|Coronel Fabriciano|Coronel Freitas|Coronel Jos\xE9 Dias|Coronel Jo\xE3o Pessoa|Coronel Jo\xE3o S\xE1|Coronel Macedo|Coronel Martins|Coronel Murta|Coronel Pacheco|Coronel Pilar|Coronel Sapucaia|Coronel Vivida|Coronel Xavier Chaves|Correia Pinto|Corrente|Correntes|Correntina|Cort\xEAs|Corumbata\xED|Corumbata\xED do Sul|Corumba\xEDba|Corumbiara|Corumb\xE1|Corumb\xE1 de Goi\xE1s|Corup\xE1|Coruripe|Cosmorama|Cosm\xF3polis|Costa Marques|Costa Rica|Cotegipe|Cotia|Cotipor\xE3|Cotrigua\xE7u|Couto Magalh\xE3es|Couto de Magalh\xE3es de Minas|Coxilha|Coxim|Coxixola|Crate\xFAs|Crato|Cravinhos|Cravol\xE2ndia|Cra\xEDbas|Crici\xFAma|Crissiumal|Cristais|Cristais Paulista|Cristal|Cristal do Sul|Cristalina|Cristal\xE2ndia|Cristal\xE2ndia do Piau\xED|Cristiano Otoni|Cristian\xF3polis|Cristina|Cristino Castro|Cristin\xE1polis|Crist\xE1lia|Crist\xF3polis|Cris\xF3lita|Cris\xF3polis|Crix\xE1s|Crix\xE1s do Tocantins|Croat\xE1|Crom\xEDnia|Crucil\xE2ndia|Cruz|Cruz Alta|Cruz Machado|Cruz das Almas|Cruz do Esp\xEDrito Santo|Cruzaltense|Cruzeiro|Cruzeiro da Fortaleza|Cruzeiro do Igua\xE7u|Cruzeiro do Oeste|Cruzeiro do Sul|Cruzeta|Cruzmaltina|Cruz\xE1lia|Cruz\xEDlia|Cubati|Cubat\xE3o|Cuiab\xE1|Cuitegi|Cuit\xE9|Cuit\xE9 de Mamanguape|Cujubim|Cumari|Cumaru|Cumaru do Norte|Cumbe|Cunha|Cunha Por\xE3|Cunhata\xED|Cuparaque|Cupira|Cura\xE7\xE1|Curimat\xE1|Curion\xF3polis|Curitiba|Curitibanos|Curi\xFAva|Currais|Currais Novos|Curral Novo do Piau\xED|Curral Velho|Curral de Cima|Curral de Dentro|Curralinho|Curralinhos|Cururupu|Curu\xE1|Curu\xE7\xE1|Curvelo|Curvel\xE2ndia|Cust\xF3dia|Cutias|C\xE1ceres|C\xE1ssia|C\xE1ssia dos Coqueiros|C\xE2ndido God\xF3i|C\xE2ndido Mendes|C\xE2ndido Mota|C\xE2ndido Rodrigues|C\xE2ndido Sales|C\xE2ndido de Abreu|C\xE9u Azul|C\xEDcero Dantas|C\xF3rrego Danta|C\xF3rrego Fundo|C\xF3rrego Novo|C\xF3rrego do Bom Jesus|C\xF3rrego do Ouro|C\xF4nego Marinho|Damian\xF3polis|Dami\xE3o|Damol\xE2ndia|Darcin\xF3polis|Datas|David Canabarro|Davin\xF3polis|Delfim Moreira|Delfin\xF3polis|Delmiro Gouveia|Delta|Demerval Lob\xE3o|Denise|Deod\xE1polis|Deputado Irapuan Pinheiro|Derrubadas|Descalvado|Descanso|Descoberto|Desterro|Desterro de Entre Rios|Desterro do Melo|Dezesseis de Novembro|Diadema|Diamante|Diamante D'Oeste|Diamante do Norte|Diamante do Sul|Diamantina|Diamantino|Dian\xF3polis|Dias d'\xC1vila|Dilermando de Aguiar|Diogo de Vasconcelos|Dion\xEDsio|Dion\xEDsio Cerqueira|Diorama|Dirce Reis|Dirceu Arcoverde|Divina Pastora|Divino|Divino das Laranjeiras|Divino de S\xE3o Louren\xE7o|Divinol\xE2ndia|Divinol\xE2ndia de Minas|Divin\xE9sia|Divin\xF3polis|Divin\xF3polis de Goi\xE1s|Divin\xF3polis do Tocantins|Divisa Alegre|Divisa Nova|Divis\xF3polis|Dobrada|Dois C\xF3rregos|Dois Irm\xE3os|Dois Irm\xE3os das Miss\xF5es|Dois Irm\xE3os do Buriti|Dois Irm\xE3os do Tocantins|Dois Lajeados|Dois Riachos|Dois Vizinhos|Dolcin\xF3polis|Dom Aquino|Dom Bas\xEDlio|Dom Bosco|Dom Cavati|Dom Eliseu|Dom Expedito Lopes|Dom Feliciano|Dom Inoc\xEAncio|Dom Joaquim|Dom Macedo Costa|Dom Pedrito|Dom Pedro|Dom Pedro de Alc\xE2ntara|Dom Silv\xE9rio|Dom Vi\xE7oso|Domingos Martins|Domingos Mour\xE3o|Dona Emma|Dona Eus\xE9bia|Dona Francisca|Dona In\xEAs|Dores de Campos|Dores de Guanh\xE3es|Dores do Indai\xE1|Dores do Rio Preto|Dores do Turvo|Dores\xF3polis|Dormentes|Douradina|Dourado|Douradoquara|Dourados|Doutor Camargo|Doutor Maur\xEDcio Cardoso|Doutor Pedrinho|Doutor Ricardo|Doutor Severiano|Doutor Ulysses|Doverl\xE2ndia|Dracena|Duartina|Duas Barras|Duas Estradas|Duer\xE9|Dumont|Duque Bacelar|Duque de Caxias|Durand\xE9|D\xE1rio Meira|Echapor\xE3|Ecoporanga|Edealina|Ed\xE9ia|Eirunep\xE9|Eldorado|Eldorado do Caraj\xE1s|Eldorado do Sul|Elesb\xE3o Veloso|Elias Fausto|Eliseu Martins|Elisi\xE1rio|El\xEDsio Medrado|El\xF3i Mendes|Emas|Emba\xFAba|Embu das Artes|Embu-Gua\xE7u|Emilian\xF3polis|Encantado|Encanto|Encruzilhada|Encruzilhada do Sul|Engenheiro Beltr\xE3o|Engenheiro Caldas|Engenheiro Coelho|Engenheiro Navarro|Engenheiro Paulo de Frontin|Engenho Velho|Entre Folhas|Entre Rios|Entre Rios de Minas|Entre Rios do Oeste|Entre Rios do Sul|Entre-Iju\xEDs|Envira|En\xE9as Marques|Epitaciol\xE2ndia|Equador|Erebango|Erechim|Erer\xEA|Ermo|Ernestina|Erval Grande|Erval Seco|Erval Velho|Erv\xE1lia|Escada|Esmeralda|Esmeraldas|Espera Feliz|Esperantina|Esperantin\xF3polis|Esperan\xE7a|Esperan\xE7a Nova|Esperan\xE7a do Sul|Espig\xE3o Alto do Igua\xE7u|Espig\xE3o D'Oeste|Espinosa|Esplanada|Espumoso|Esp\xEDrito Santo|Esp\xEDrito Santo do Dourado|Esp\xEDrito Santo do Pinhal|Esp\xEDrito Santo do Turvo|Esta\xE7\xE3o|Esteio|Estiva|Estiva Gerbi|Estreito|Estrela|Estrela Dalva|Estrela Velha|Estrela d'Oeste|Estrela de Alagoas|Estrela do Indai\xE1|Estrela do Norte|Estrela do Sul|Est\xE2ncia|Est\xE2ncia Velha|Euclides da Cunha|Euclides da Cunha Paulista|Eugen\xF3polis|Eug\xEAnio de Castro|Eun\xE1polis|Eus\xE9bio|Ewbank da C\xE2mara|Extrema|Extremoz|Exu|Fagundes|Fagundes Varela|Faina|Fama|Faria Lemos|Farias Brito|Faro|Farol|Farroupilha|Fartura|Fartura do Piau\xED|Faxinal|Faxinal do Soturno|Faxinal dos Guedes|Faxinalzinho|Fazenda Nova|Fazenda Rio Grande|Fazenda Vilanova|Feij\xF3|Feira Grande|Feira Nova|Feira Nova do Maranh\xE3o|Feira da Mata|Feira de Santana|Felipe Guerra|Felisburgo|Felixl\xE2ndia|Feliz|Feliz Deserto|Feliz Natal|Fel\xEDcio dos Santos|Fernandes Pinheiro|Fernandes Tourinho|Fernando Falc\xE3o|Fernando Pedroza|Fernando Prestes|Fernando de Noronha|Fernand\xF3polis|Fern\xE3o|Ferraz de Vasconcelos|Ferreira Gomes|Ferreiros|Ferros|Fervedouro|Figueira|Figueir\xE3o|Figueir\xF3polis|Figueir\xF3polis D'Oeste|Filad\xE9lfia|Firmino Alves|Firmin\xF3polis|Flexeiras|Flor da Serra do Sul|Flor do Sert\xE3o|Flora Rica|Flora\xED|Floreal|Flores|Flores da Cunha|Flores de Goi\xE1s|Flores do Piau\xED|Floresta|Floresta Azul|Floresta do Araguaia|Floresta do Piau\xED|Florestal|Florest\xF3polis|Floriano|Floriano Peixoto|Florian\xF3polis|Flor\xE2nia|Flor\xEDnia|Fl\xF3rida|Fl\xF3rida Paulista|Fonte Boa|Fontoura Xavier|Formiga|Formigueiro|Formosa|Formosa da Serra Negra|Formosa do Oeste|Formosa do Rio Preto|Formosa do Sul|Formoso|Formoso do Araguaia|Forquetinha|Forquilha|Forquilhinha|Fortaleza|Fortaleza de Minas|Fortaleza do Taboc\xE3o|Fortaleza dos Nogueiras|Fortaleza dos Valos|Fortim|Fortuna|Fortuna de Minas|Foz do Igua\xE7u|Foz do Jord\xE3o|Fraiburgo|Franca|Francin\xF3polis|Francisco Alves|Francisco Ayres|Francisco Badar\xF3|Francisco Beltr\xE3o|Francisco Dantas|Francisco Dumont|Francisco Macedo|Francisco Morato|Francisco Santos|Francisco S\xE1|Francisc\xF3polis|Franco da Rocha|Frecheirinha|Frederico Westphalen|Frei Gaspar|Frei Inoc\xEAncio|Frei Lagonegro|Frei Martinho|Frei Miguelinho|Frei Paulo|Frei Rog\xE9rio|Fronteira|Fronteira dos Vales|Fronteiras|Fruta de Leite|Frutal|Frutuoso Gomes|Fund\xE3o|Funil\xE2ndia|F\xE1tima|F\xE1tima do Sul|F\xEAnix|Gabriel Monteiro|Gado Bravo|Galil\xE9ia|Galinhos|Galv\xE3o|Gameleira|Gameleira de Goi\xE1s|Gameleiras|Gandu|Garanhuns|Gararu|Garibaldi|Garopaba|Garraf\xE3o do Norte|Garruchos|Garuva|Gar\xE7a|Gaspar|Gast\xE3o Vidigal|Gaurama|Gavi\xE3o|Gavi\xE3o Peixoto|Ga\xFAcha do Norte|Geminiano|General Carneiro|General C\xE2mara|General Maynard|General Salgado|General Sampaio|Gentil|Gentio do Ouro|Getulina|Get\xFAlio Vargas|Gilbu\xE9s|Girau do Ponciano|Giru\xE1|Glaucil\xE2ndia|Glic\xE9rio|Glorinha|Gl\xF3ria|Gl\xF3ria D'Oeste|Gl\xF3ria de Dourados|Gl\xF3ria do Goit\xE1|Godofredo Viana|Godoy Moreira|Goiabeira|Goiana|Goiandira|Goianinha|Goianira|Goianorte|Goian\xE1|Goian\xE1polis|Goian\xE9sia|Goian\xE9sia do Par\xE1|Goiatins|Goiatuba|Goioer\xEA|Goioxim|Goi\xE1s|Goi\xE2nia|Gongogi|Gonzaga|Gon\xE7alves|Gon\xE7alves Dias|Gouveia|Gouvel\xE2ndia|Governador Archer|Governador Celso Ramos|Governador Dix-Sept Rosado|Governador Edison Lob\xE3o|Governador Eug\xEAnio Barros|Governador Jorge Teixeira|Governador Lindenberg|Governador Luiz Rocha|Governador Mangabeira|Governador Newton Bello|Governador Nunes Freire|Governador Valadares|Gracho Cardoso|Graja\xFA|Gramado|Gramado Xavier|Gramado dos Loureiros|Grandes Rios|Granito|Granja|Granjeiro|Gravatal|Gravata\xED|Gravat\xE1|Gra\xE7a|Gra\xE7a Aranha|Groa\xEDras|Grossos|Grupiara|Gr\xE3o Mogol|Gr\xE3o Par\xE1|Guabiju|Guabiruba|Guadalupe|Guaimb\xEA|Guaira\xE7\xE1|Guai\xE7ara|Guai\xFAba|Guajar\xE1|Guajar\xE1-Mirim|Guajeru|Guamar\xE9|Guamiranga|Guanambi|Guanh\xE3es|Guapiara|Guapia\xE7u|Guapimirim|Guapirama|Guaporema|Guapor\xE9|Guap\xE9|Guap\xF3|Guarabira|Guaraci|Guaraciaba|Guaraciaba do Norte|Guaraciama|Guaramiranga|Guaramirim|Guarani|Guarani d'Oeste|Guarani das Miss\xF5es|Guarani de Goi\xE1s|Guarania\xE7u|Guarant\xE3|Guarant\xE3 do Norte|Guaran\xE9sia|Guarapari|Guarapuava|Guaraque\xE7aba|Guararapes|Guararema|Guarar\xE1|Guaratinga|Guaratinguet\xE1|Guaratuba|Guara\xE7a\xED|Guara\xED|Guara\xEDta|Guarda-Mor|Guare\xED|Guariba|Guaribas|Guarinos|Guaruj\xE1|Guaruj\xE1 do Sul|Guarulhos|Guar\xE1|Guatamb\xFA|Guatapar\xE1|Guaxup\xE9|Gua\xE7u\xED|Gua\xEDba|Gua\xEDra|Guia Lopes da Laguna|Guidoval|Guimar\xE2nia|Guimar\xE3es|Guiratinga|Guiricema|Gurinhat\xE3|Gurinh\xE9m|Gurj\xE3o|Gurupi|Gurup\xE1|Guzol\xE2ndia|G\xE1lia|Harmonia|Heitora\xED|Heliodora|Heli\xF3polis|Hercul\xE2ndia|Herval|Herval d'Oeste|Herveiras|Hidrolina|Hidrol\xE2ndia|Holambra|Hon\xF3rio Serpa|Horizonte|Horizontina|Hortol\xE2ndia|Hugo Napole\xE3o|Hulha Negra|Humait\xE1|Humberto de Campos|Iacanga|Iaciara|Iacri|Iapu|Iaras|Iati|Ia\xE7u|Ibaiti|Ibarama|Ibaretama|Ibateguara|Ibatiba|Ibat\xE9|Ibema|Ibertioga|Ibiam|Ibiapina|Ibiara|Ibiassuc\xEA|Ibia\xE7\xE1|Ibia\xED|Ibicara\xED|Ibicar\xE9|Ibicoara|Ibicuitinga|Ibicu\xED|Ibimirim|Ibipeba|Ibipitanga|Ibipor\xE3|Ibiquera|Ibiracatu|Ibiraci|Ibiraiaras|Ibirajuba|Ibirama|Ibirapitanga|Ibirapuit\xE3|Ibirapu\xE3|Ibirarema|Ibirataia|Ibira\xE7u|Ibirit\xE9|Ibirub\xE1|Ibir\xE1|Ibitiara|Ibitinga|Ibitirama|Ibitit\xE1|Ibiti\xFAra de Minas|Ibituruna|Ibi\xE1|Ibi\xFAna|Ibotirama|Icapu\xED|Icara\xED de Minas|Icara\xEDma|Icatu|Ichu|Iconha|Ic\xE9m|Ic\xF3|Ielmo Marinho|Iep\xEA|Igaci|Igapor\xE3|Igaracy|Igarapava|Igarap\xE9|Igarap\xE9 Grande|Igarap\xE9 do Meio|Igarap\xE9-A\xE7u|Igarap\xE9-Miri|Igarassu|Igaratinga|Igarat\xE1|Igara\xE7u do Tiet\xEA|Igrapi\xFAna|Igreja Nova|Igrejinha|Iguaba Grande|Iguape|Iguaracy|Iguara\xE7u|Iguatama|Iguatemi|Iguatu|Igua\xED|Ijaci|Iju\xED|Ilha Comprida|Ilha Grande|Ilha Solteira|Ilha das Flores|Ilha de Itamarac\xE1|Ilhabela|Ilhota|Ilh\xE9us|Ilic\xEDnea|Il\xF3polis|Imaculada|Imaru\xED|Imba\xFA|Imbituba|Imbituva|Imbuia|Imb\xE9|Imb\xE9 de Minas|Imigrante|Imperatriz|Inaciol\xE2ndia|Inaj\xE1|Inconfidentes|Indaiabira|Indaial|Indaiatuba|Independ\xEAncia|Indiana|Indian\xF3polis|Indiapor\xE3|Indiara|Indiaroba|Indiava\xED|Ingazeira|Inga\xED|Ing\xE1|Inhacor\xE1|Inhambupe|Inhangapi|Inhapi|Inhapim|Inha\xFAma|Inhuma|Inhumas|Inimutaba|Inoc\xEAncia|In\xE1cio Martins|In\xFAbia Paulista|Iomer\xEA|Ipaba|Ipameri|Ipanema|Ipangua\xE7u|Ipaporanga|Ipatinga|Ipaumirim|Ipaussu|Ipecaet\xE1|Iper\xF3|Ipe\xFAna|Ipia\xE7u|Ipia\xFA|Ipigu\xE1|Ipira|Ipiranga|Ipiranga de Goi\xE1s|Ipiranga do Norte|Ipiranga do Piau\xED|Ipiranga do Sul|Ipir\xE1|Ipixuna|Ipixuna do Par\xE1|Ipojuca|Iporanga|Ipor\xE1|Ipor\xE3|Ipor\xE3 do Oeste|Ipu|Ipua\xE7u|Ipubi|Ipueira|Ipueiras|Ipui\xFAna|Ipumirim|Ipupiara|Ipu\xE3|Ip\xEA|Iracema|Iracema do Oeste|Iraceminha|Iracem\xE1polis|Irajuba|Iramaia|Iranduba|Irani|Irapuru|Irapu\xE3|Iraquara|Irar\xE1|Irati|Irau\xE7uba|Ira\xED|Ira\xED de Minas|Irec\xEA|Iretama|Irine\xF3polis|Irituia|Irupi|Isa\xEDas Coelho|Israel\xE2ndia|Itaara|Itabaiana|Itabaianinha|Itabela|Itaberaba|Itabera\xED|Itaber\xE1|Itabi|Itabira|Itabirinha|Itabirito|Itabora\xED|Itabuna|Itacaj\xE1|Itacambira|Itacarambi|Itacar\xE9|Itacoatiara|Itacuruba|Itacurubi|Itaet\xE9|Itagi|Itagib\xE1|Itagimirim|Itaguaj\xE9|Itaguara|Itaguari|Itaguaru|Itaguatins|Itagua\xE7u|Itagua\xE7u da Bahia|Itagua\xED|Itain\xF3polis|Itaipava do Graja\xFA|Itaipul\xE2ndia|Itaip\xE9|Itaitinga|Itaituba|Itai\xE7aba|Itai\xF3polis|Itaja\xED|Itajobi|Itaju|Itaju do Col\xF4nia|Itajub\xE1|Itaju\xEDpe|Itaj\xE1|Italva|Itamaraju|Itamarandiba|Itamarati|Itamarati de Minas|Itamari|Itambacuri|Itambarac\xE1|Itamb\xE9|Itamb\xE9 do Mato Dentro|Itamogi|Itamonte|Itanagra|Itanhandu|Itanhang\xE1|Itanha\xE9m|Itanhomi|Itanh\xE9m|Itaobim|Itaocara|Itapaci|Itapagipe|Itapaj\xE9|Itaparica|Itapebi|Itapecerica|Itapecerica da Serra|Itapecuru Mirim|Itapejara d'Oeste|Itapema|Itapemirim|Itaperuna|Itaperu\xE7u|Itapetim|Itapetinga|Itapetininga|Itapeva|Itapevi|Itapicuru|Itapipoca|Itapira|Itapiranga|Itapirapu\xE3|Itapirapu\xE3 Paulista|Itapiratins|Itapissuma|Itapitanga|Itapi\xFAna|Itaporanga|Itaporanga d'Ajuda|Itapororoca|Itapor\xE3|Itapor\xE3 do Tocantins|Itapo\xE1|Itapuca|Itapura|Itapuranga|Itapu\xE3 do Oeste|Itapu\xED|Itap\xE9|Itaquaquecetuba|Itaquara|Itaqui|Itaquira\xED|Itaquitinga|Itarana|Itarantim|Itarar\xE9|Itarema|Itariri|Itarum\xE3|Itati|Itatiaia|Itatiaiu\xE7u|Itatiba|Itatiba do Sul|Itatim|Itatinga|Itatira|Itatuba|Itaubal|Itaueira|Itau\xE7u|Itaverava|Ita\xED|Ita\xEDba|Ita\xF3ca|Ita\xFA|Ita\xFA de Minas|Ita\xFAba|Ita\xFAna|Ita\xFAna do Sul|Itinga|Itinga do Maranh\xE3o|Itiquira|Itirapina|Itirapu\xE3|Itiru\xE7u|Iti\xFAba|Itobi|Itoror\xF3|Itu|Itua\xE7u|Ituber\xE1|Itueta|Ituiutaba|Itumbiara|Itumirim|Itupeva|Itupiranga|Ituporanga|Iturama|Itutinga|Ituverava|It\xE1|It\xE1polis|Iui\xFA|Ivaipor\xE3|Ivatuba|Ivat\xE9|Iva\xED|Ivinhema|Ivol\xE2ndia|Ivor\xE1|Ivoti|I\xE7ara|I\xFAna|Jaboat\xE3o dos Guararapes|Jaborandi|Jabor\xE1|Jaboti|Jaboticaba|Jaboticabal|Jaboticatubas|Jacaraci|Jacara\xFA|Jacareacanga|Jacarezinho|Jacare\xED|Jacar\xE9 dos Homens|Jaci|Jaciara|Jacinto|Jacinto Machado|Jacobina|Jacobina do Piau\xED|Jacuizinho|Jacund\xE1|Jacupiranga|Jacutinga|Jacu\xED|Jacu\xEDpe|Jaguapit\xE3|Jaguaquara|Jaguarari|Jaguara\xE7u|Jaguaretama|Jaguari|Jaguaria\xEDva|Jaguaribara|Jaguaribe|Jaguaripe|Jaguari\xFAna|Jaguaruana|Jaguaruna|Jaguar\xE3o|Jaguar\xE9|Jaic\xF3s|Jales|Jambeiro|Jampruca|Jana\xFAba|Jandaia|Jandaia do Sul|Janda\xEDra|Jandira|Jandu\xEDs|Jangada|Jani\xF3polis|Janu\xE1ria|Janu\xE1rio Cicco (Boa Sa\xFAde)|Japaratinga|Japaratuba|Japara\xEDba|Japeri|Japi|Japira|Japoat\xE3|Japonvar|Japor\xE3|Japur\xE1|Jaqueira|Jaquirana|Jaraguari|Jaragu\xE1|Jaragu\xE1 do Sul|Jaramataia|Jardim|Jardim Alegre|Jardim Olinda|Jardim de Angicos|Jardim de Piranhas|Jardim do Mulato|Jardim do Serid\xF3|Jardin\xF3polis|Jari|Jarinu|Jaru|Jataizinho|Jata\xED|Jata\xFAba|Jate\xED|Jati|Jatob\xE1|Jatob\xE1 do Piau\xED|Jaupaci|Jauru|Ja\xE7an\xE3|Ja\xEDba|Ja\xFA|Ja\xFA do Tocantins|Jeceaba|Jenipapo de Minas|Jenipapo dos Vieiras|Jequeri|Jequita\xED|Jequitib\xE1|Jequitinhonha|Jequi\xE1 da Praia|Jequi\xE9|Jeremoabo|Jeric\xF3|Jeriquara|Jerumenha|Jer\xF4nimo Monteiro|Jesu\xE2nia|Jesu\xEDtas|Jes\xFApolis|Ji-Paran\xE1|Jijoca de Jericoacoara|Jiquiri\xE7\xE1|Jita\xFAna|Joan\xE9sia|Joan\xF3polis|Joaquim Fel\xEDcio|Joaquim Gomes|Joaquim Nabuco|Joaquim Pires|Joaquim T\xE1vora|Joa\xE7aba|Joa\xEDma|Joca Claudino|Joca Marques|Joinville|Jord\xE2nia|Jord\xE3o|Josel\xE2ndia|Josen\xF3polis|Jos\xE9 Boiteux|Jos\xE9 Bonif\xE1cio|Jos\xE9 Gon\xE7alves de Minas|Jos\xE9 Raydan|Jos\xE9 da Penha|Jos\xE9 de Freitas|Jovi\xE2nia|Jo\xE3o Alfredo|Jo\xE3o Costa|Jo\xE3o C\xE2mara|Jo\xE3o Dias|Jo\xE3o Dourado|Jo\xE3o Lisboa|Jo\xE3o Monlevade|Jo\xE3o Neiva|Jo\xE3o Pessoa|Jo\xE3o Pinheiro|Jo\xE3o Ramalho|Juara|Juarez T\xE1vora|Juarina|Juatuba|Juazeirinho|Juazeiro|Juazeiro do Norte|Juazeiro do Piau\xED|Jucati|Jucurutu|Jucuru\xE7u|Juc\xE1s|Juiz de Fora|Jumirim|Junco do Maranh\xE3o|Junco do Serid\xF3|Jundia\xED|Jundia\xED do Sul|Jundi\xE1|Junqueiro|Junqueir\xF3polis|Jupi|Jupi\xE1|Juquitiba|Juqui\xE1|Juramento|Juranda|Jurema|Juripiranga|Juru|Juruaia|Juruena|Juruti|Juru\xE1|Juscimeira|Jussara|Jussari|Jussiape|Juta\xED|Juti|Juven\xEDlia|Ju\xEDna|J\xF3ia|J\xFAlio Borges|J\xFAlio Mesquita|J\xFAlio de Castilhos|Kalor\xE9|Lacerd\xF3polis|Ladainha|Lad\xE1rio|Lafaiete Coutinho|Lagamar|Lagarto|Lages|Lago Verde|Lago da Pedra|Lago do Junco|Lago dos Rodrigues|Lagoa|Lagoa Alegre|Lagoa Bonita do Sul|Lagoa Dourada|Lagoa Formosa|Lagoa Grande|Lagoa Grande do Maranh\xE3o|Lagoa Nova|Lagoa Real|Lagoa Salgada|Lagoa Santa|Lagoa Seca|Lagoa Vermelha|Lagoa d'Anta|Lagoa da Canoa|Lagoa da Confus\xE3o|Lagoa da Prata|Lagoa de Dentro|Lagoa de Itaenga|Lagoa de Pedras|Lagoa de S\xE3o Francisco|Lagoa de Velhos|Lagoa do Barro do Piau\xED|Lagoa do Carro|Lagoa do Mato|Lagoa do Ouro|Lagoa do Piau\xED|Lagoa do S\xEDtio|Lagoa do Tocantins|Lagoa dos Gatos|Lagoa dos Patos|Lagoa dos Tr\xEAs Cantos|Lagoinha|Lagoinha do Piau\xED|Lago\xE3o|Laguna|Laguna Carap\xE3|Laje|Laje do Muria\xE9|Lajeado|Lajeado Grande|Lajeado Novo|Lajeado do Bugre|Lajedinho|Lajedo|Lajedo do Tabocal|Lajed\xE3o|Lajes|Lajes Pintadas|Lajinha|Lamar\xE3o|Lambari|Lambari D'Oeste|Lamim|Landri Sales|Lapa|Lap\xE3o|Laranja da Terra|Laranjal|Laranjal Paulista|Laranjal do Jari|Laranjeiras|Laranjeiras do Sul|Lassance|Lastro|Laurentino|Lauro Muller|Lauro de Freitas|Lavandeira|Lavras|Lavras da Mangabeira|Lavras do Sul|Lavrinhas|Lav\xEDnia|Leandro Ferreira|Lebon R\xE9gis|Leme|Leme do Prado|Len\xE7\xF3is|Len\xE7\xF3is Paulista|Leoberto Leal|Leopoldina|Leopoldo de Bulh\xF5es|Le\xF3polis|Liberato Salzano|Liberdade|Lic\xEDnio de Almeida|Lidian\xF3polis|Lima Campos|Lima Duarte|Limeira|Limeira do Oeste|Limoeiro|Limoeiro de Anadia|Limoeiro do Ajuru|Limoeiro do Norte|Lindoeste|Lindolfo Collor|Lind\xF3ia|Lind\xF3ia do Sul|Linha Nova|Linhares|Lins|Livramento|Livramento de Nossa Senhora|Lizarda|Loanda|Lobato|Logradouro|Londrina|Lontra|Lontras|Lorena|Loreto|Lourdes|Louveira|Lucas do Rio Verde|Lucena|Lucian\xF3polis|Luciara|Lucr\xE9cia|Luc\xE9lia|Luisburgo|Luisl\xE2ndia|Luiz Alves|Luiziana|Luizi\xE2nia|Lumin\xE1rias|Lunardelli|Lupion\xF3polis|Lup\xE9rcio|Lut\xE9cia|Luz|Luzerna|Luzil\xE2ndia|Luzin\xF3polis|Luzi\xE2nia|Lu\xEDs Ant\xF4nio|Lu\xEDs Correia|Lu\xEDs Domingues|Lu\xEDs Eduardo Magalh\xE3es|Lu\xEDs Gomes|L\xE1brea|Macajuba|Macambira|Macaparana|Macap\xE1|Macarani|Macatuba|Macau|Macaubal|Maca\xE9|Maca\xEDba|Maca\xFAbas|Maced\xF4nia|Macei\xF3|Machacalis|Machadinho|Machadinho D'Oeste|Machado|Machados|Macieira|Macuco|Macurur\xE9|Madalena|Madeiro|Madre de Deus|Madre de Deus de Minas|Maetinga|Mafra|Magalh\xE3es Barata|Magalh\xE3es de Almeida|Magda|Mag\xE9|Maiquinique|Mairi|Mairinque|Mairipor\xE3|Mairipotaba|Major Gercino|Major Isidoro|Major Sales|Major Vieira|Malacacheta|Malhada|Malhada de Pedras|Malhada dos Bois|Malhador|Mallet|Malta|Mamanguape|Mamba\xED|Mambor\xEA|Mamonas|Mampituba|Manacapuru|Manaquiri|Manari|Manaus|Mana\xEDra|Mandaguari|Mandagua\xE7u|Mandirituba|Manduri|Manfrin\xF3polis|Manga|Mangaratiba|Mangueirinha|Manhua\xE7u|Manhumirim|Manicor\xE9|Manoel Em\xEDdio|Manoel Ribas|Manoel Urbano|Manoel Viana|Manoel Vitorino|Mansid\xE3o|Mantena|Manten\xF3polis|Maquin\xE9|Mar Vermelho|Mar de Espanha|Mara Rosa|Marab\xE1|Marab\xE1 Paulista|Maracaju|Maracaj\xE1|Maracana\xFA|Maracan\xE3|Maraca\xE7um\xE9|Maraca\xED|Marac\xE1s|Maragogi|Maragogipe|Maraial|Maraj\xE1 do Sena|Maranguape|Maranh\xE3ozinho|Marapanim|Marapoama|Marata\xEDzes|Marat\xE1|Marau|Maravilha|Maravilhas|Mara\xE3|Mara\xFA|Marca\xE7\xE3o|Marcelino Ramos|Marcelino Vieira|Marcel\xE2ndia|Marcion\xEDlio Souza|Marco|Marcol\xE2ndia|Marcos Parente|Marechal C\xE2ndido Rondon|Marechal Deodoro|Marechal Floriano|Marechal Thaumaturgo|Marema|Mari|Maria Helena|Maria da F\xE9|Marialva|Mariana|Mariana Pimentel|Mariano Moro|Marian\xF3polis do Tocantins|Maribondo|Maric\xE1|Marilac|Marilena|Mariluz|Maril\xE2ndia|Maril\xE2ndia do Sul|Maring\xE1|Marin\xF3polis|Marip\xE1|Marip\xE1 de Minas|Marituba|Mariz\xF3polis|Mari\xE1polis|Mari\xF3polis|Marli\xE9ria|Marmeleiro|Marmel\xF3polis|Marques de Souza|Marquinho|Martinho Campos|Martins|Martins Soares|Martin\xF3pole|Martin\xF3polis|Maruim|Marumbi|Marzag\xE3o|Mar\xEDlia|Mascote|Massap\xEA|Massap\xEA do Piau\xED|Massaranduba|Mata|Mata Grande|Mata Roma|Mata Verde|Mata de S\xE3o Jo\xE3o|Mataraca|Mateiros|Matel\xE2ndia|Materl\xE2ndia|Mateus Leme|Mathias Lobato|Matias Barbosa|Matias Cardoso|Matias Ol\xEDmpio|Matina|Matinha|Matinhas|Matinhos|Matip\xF3|Mato Castelhano|Mato Grosso|Mato Leit\xE3o|Mato Queimado|Mato Rico|Mato Verde|Matos Costa|Matozinhos|Matrinch\xE3|Matriz de Camaragibe|Matup\xE1|Matur\xE9ia|Matutina|Mat\xE3o|Mat\xF5es|Mat\xF5es do Norte|Mauril\xE2ndia|Mauril\xE2ndia do Tocantins|Mauriti|Mau\xE1|Mau\xE1 da Serra|Mau\xE9s|Maxaranguape|Maximiliano de Almeida|Mazag\xE3o|Ma\xE7ambar\xE1|Medeiros|Medeiros Neto|Medianeira|Medicil\xE2ndia|Medina|Meleiro|Melga\xE7o|Mendes|Mendes Pimentel|Mendon\xE7a|Mercedes|Merc\xEAs|Meridiano|Meruoca|Mesquita|Messias|Messias Targino|Mes\xF3polis|Miguel Alves|Miguel Calmon|Miguel Le\xE3o|Miguel Pereira|Miguel\xF3polis|Milagres|Milagres do Maranh\xE3o|Milh\xE3|Milton Brand\xE3o|Mimoso de Goi\xE1s|Mimoso do Sul|Minador do Negr\xE3o|Minas Novas|Minas do Le\xE3o|Mina\xE7u|Minduri|Mineiros|Mineiros do Tiet\xEA|Ministro Andreazza|Mira Estrela|Mirabela|Miracatu|Miracema|Miracema do Tocantins|Mirador|Miradouro|Miragua\xED|Miranda|Miranda do Norte|Mirandiba|Mirand\xF3polis|Mirangaba|Miranorte|Mirante|Mirante da Serra|Mirante do Paranapanema|Miraselva|Mirassol|Mirassol d'Oeste|Mirassol\xE2ndia|Mirav\xE2nia|Mira\xED|Mira\xEDma|Mirim Doce|Mirinzal|Missal|Miss\xE3o Velha|Mocajuba|Mococa|Modelo|Moeda|Moema|Mogeiro|Mogi Gua\xE7u|Mogi Mirim|Mogi das Cruzes|Moipor\xE1|Moita Bonita|Moju|Moju\xED dos Campos|Momba\xE7a|Mombuca|Monda\xED|Mongagu\xE1|Monjolos|Monsenhor Gil|Monsenhor Hip\xF3lito|Monsenhor Paulo|Monsenhor Tabosa|Montadas|Montalv\xE2nia|Montanha|Montanhas|Montauri|Monte Alegre|Monte Alegre de Goi\xE1s|Monte Alegre de Minas|Monte Alegre de Sergipe|Monte Alegre do Piau\xED|Monte Alegre do Sul|Monte Alegre dos Campos|Monte Alto|Monte Apraz\xEDvel|Monte Azul|Monte Azul Paulista|Monte Belo|Monte Belo do Sul|Monte Carlo|Monte Carmelo|Monte Castelo|Monte Formoso|Monte Horebe|Monte Mor|Monte Negro|Monte Santo|Monte Santo de Minas|Monte Santo do Tocantins|Monte Si\xE3o|Monte das Gameleiras|Monte do Carmo|Monteiro|Monteiro Lobato|Monteir\xF3polis|Montenegro|Montes Altos|Montes Claros|Montes Claros de Goi\xE1s|Montezuma|Montividiu|Montividiu do Norte|Mon\xE7\xE3o|Mon\xE7\xF5es|Morada Nova|Morada Nova de Minas|Mora\xFAjo|Moreil\xE2ndia|Moreira Sales|Moreno|Morma\xE7o|Morpar\xE1|Morretes|Morrinhos|Morrinhos do Sul|Morro Agudo|Morro Agudo de Goi\xE1s|Morro Cabe\xE7a no Tempo|Morro Grande|Morro Redondo|Morro Reuter|Morro da Fuma\xE7a|Morro da Gar\xE7a|Morro do Chap\xE9u|Morro do Chap\xE9u do Piau\xED|Morro do Pilar|Morros|Mortugaba|Morungaba|Mossor\xF3|Moss\xE2medes|Mostardas|Motuca|Mozarl\xE2ndia|Muan\xE1|Mucaja\xED|Mucambo|Mucug\xEA|Mucuri|Mucurici|Muitos Cap\xF5es|Muliterno|Mulungu|Mulungu do Morro|Mundo Novo|Munhoz|Munhoz de Melo|Muniz Ferreira|Muniz Freire|Muqui|Muqu\xE9m de S\xE3o Francisco|Muria\xE9|Muribeca|Murici|Murici dos Portelas|Muricil\xE2ndia|Muritiba|Murutinga do Sul|Mutum|Mutun\xF3polis|Mutu\xEDpe|Muzambinho|Mu\xE7um|M\xE1rio Campos|M\xE2ncio Lima|M\xE3e d'\xC1gua|M\xE3e do Rio|Nacip Raydan|Nantes|Nanuque|Naque|Narandiba|Natal|Natal\xE2ndia|Natividade|Natividade da Serra|Natuba|Nat\xE9rcia|Navegantes|Navira\xED|Nazareno|Nazarezinho|Nazar\xE9|Nazar\xE9 Paulista|Nazar\xE9 da Mata|Nazar\xE9 do Piau\xED|Naz\xE1ria|Naz\xE1rio|Nepomuceno|Ner\xF3polis|Neves Paulista|Ne\xF3polis|Nhamund\xE1|Nhandeara|Nicolau Vergueiro|Nilo Pe\xE7anha|Nil\xF3polis|Nina Rodrigues|Ninheira|Nioaque|Nipo\xE3|Niquel\xE2ndia|Niter\xF3i|Nobres|Nonoai|Nordestina|Normandia|Nortel\xE2ndia|Nossa Senhora Aparecida|Nossa Senhora da Gl\xF3ria|Nossa Senhora das Dores|Nossa Senhora das Gra\xE7as|Nossa Senhora de Lourdes|Nossa Senhora de Nazar\xE9|Nossa Senhora do Livramento|Nossa Senhora do Socorro|Nossa Senhora dos Rem\xE9dios|Nova Alian\xE7a|Nova Alian\xE7a do Iva\xED|Nova Alvorada|Nova Alvorada do Sul|Nova Am\xE9rica|Nova Am\xE9rica da Colina|Nova Andradina|Nova Ara\xE7\xE1|Nova Aurora|Nova Bandeirantes|Nova Bassano|Nova Bel\xE9m|Nova Boa Vista|Nova Brasil\xE2ndia|Nova Brasil\xE2ndia D'Oeste|Nova Br\xE9scia|Nova Campina|Nova Cana\xE3|Nova Cana\xE3 Paulista|Nova Cana\xE3 do Norte|Nova Candel\xE1ria|Nova Cantu|Nova Castilho|Nova Colinas|Nova Crix\xE1s|Nova Cruz|Nova Era|Nova Erechim|Nova Esperan\xE7a|Nova Esperan\xE7a do Piri\xE1|Nova Esperan\xE7a do Sudoeste|Nova Esperan\xE7a do Sul|Nova Europa|Nova Floresta|Nova Friburgo|Nova F\xE1tima|Nova Gl\xF3ria|Nova Granada|Nova Guarita|Nova Guataporanga|Nova Hartz|Nova Ibi\xE1|Nova Igua\xE7u|Nova Igua\xE7u de Goi\xE1s|Nova Independ\xEAncia|Nova Iorque|Nova Ipixuna|Nova Itaberaba|Nova Itarana|Nova Lacerda|Nova Laranjeiras|Nova Lima|Nova Londrina|Nova Luzit\xE2nia|Nova Mamor\xE9|Nova Maril\xE2ndia|Nova Maring\xE1|Nova Monte Verde|Nova Mutum|Nova M\xF3dica|Nova Nazar\xE9|Nova Odessa|Nova Olinda|Nova Olinda do Maranh\xE3o|Nova Olinda do Norte|Nova Ol\xEDmpia|Nova Palma|Nova Palmeira|Nova Petr\xF3polis|Nova Ponte|Nova Porteirinha|Nova Prata|Nova Prata do Igua\xE7u|Nova P\xE1dua|Nova Ramada|Nova Reden\xE7\xE3o|Nova Resende|Nova Roma|Nova Roma do Sul|Nova Rosal\xE2ndia|Nova Russas|Nova Santa B\xE1rbara|Nova Santa Helena|Nova Santa Rita|Nova Santa Rosa|Nova Serrana|Nova Soure|Nova Tebas|Nova Timboteua|Nova Trento|Nova Ubirat\xE3|Nova Uni\xE3o|Nova Veneza|Nova Ven\xE9cia|Nova Vi\xE7osa|Nova Xavantina|Novais|Novo Acordo|Novo Air\xE3o|Novo Alegre|Novo Aripuan\xE3|Novo Barreiro|Novo Brasil|Novo Cabrais|Novo Cruzeiro|Novo Gama|Novo Hamburgo|Novo Horizonte|Novo Horizonte do Norte|Novo Horizonte do Oeste|Novo Horizonte do Sul|Novo Itacolomi|Novo Jardim|Novo Lino|Novo Machado|Novo Mundo|Novo Oriente|Novo Oriente de Minas|Novo Oriente do Piau\xED|Novo Planalto|Novo Progresso|Novo Repartimento|Novo Santo Ant\xF4nio|Novo S\xE3o Joaquim|Novo Tiradentes|Novo Triunfo|Novo Xingu|Novorizonte|Nuporanga|N\xE3o-Me-Toque|N\xEDsia Floresta|Ocara|Ocau\xE7u|Oeiras|Oeiras do Par\xE1|Oiapoque|Olaria|Olho D'\xC1gua do Piau\xED|Olho d'\xC1gua|Olho d'\xC1gua Grande|Olho d'\xC1gua das Cunh\xE3s|Olho d'\xC1gua das Flores|Olho d'\xC1gua do Casado|Olho-d'\xC1gua do Borges|Olhos d'\xC1gua|Olinda|Olinda Nova do Maranh\xE3o|Olindina|Olivedos|Oliveira|Oliveira Fortes|Oliveira de F\xE1tima|Oliveira dos Brejinhos|Oliven\xE7a|Ol\xEDmpia|Ol\xEDmpio Noronha|Onda Verde|On\xE7a de Pitangui|Orat\xF3rios|Oriente|Orindi\xFAva|Oriximin\xE1|Orizona|Oriz\xE2nia|Orleans|Orl\xE2ndia|Orob\xF3|Oroc\xF3|Ortigueira|Or\xF3s|Osasco|Oscar Bressane|Osvaldo Cruz|Os\xF3rio|Otac\xEDlio Costa|Ouricuri|Ouril\xE2ndia do Norte|Ourinhos|Ourizona|Ouri\xE7angas|Ouro|Ouro Branco|Ouro Fino|Ouro Preto|Ouro Preto do Oeste|Ouro Velho|Ouro Verde|Ouro Verde de Goi\xE1s|Ouro Verde de Minas|Ouro Verde do Oeste|Ouroeste|Ourol\xE2ndia|Our\xE9m|Ouvidor|Pacaembu|Pacajus|Pacaj\xE1|Pacaraima|Pacatuba|Pacoti|Pacuj\xE1|Padre Bernardo|Padre Carvalho|Padre Marcos|Padre Para\xEDso|Paes Landim|Pai Pedro|Paial|Paim Filho|Paineiras|Painel|Pains|Paiva|Pai\xE7andu|Paje\xFA do Piau\xED|Palestina|Palestina de Goi\xE1s|Palestina do Par\xE1|Palhano|Palho\xE7a|Palma|Palma Sola|Palmares|Palmares Paulista|Palmares do Sul|Palmas|Palmas de Monte Alto|Palmeira|Palmeira d'Oeste|Palmeira das Miss\xF5es|Palmeira do Piau\xED|Palmeira dos \xCDndios|Palmeirais|Palmeirante|Palmeiras|Palmeiras de Goi\xE1s|Palmeiras do Tocantins|Palmeirina|Palmeir\xE2ndia|Palmeir\xF3polis|Palmelo|Palmin\xF3polis|Palmital|Palmitinho|Palmitos|Palm\xE1cia|Palm\xF3polis|Palotina|Panambi|Panam\xE1|Pancas|Panelas|Panorama|Pantano Grande|Papagaios|Papanduva|Paquet\xE1|Paracambi|Paracatu|Paracuru|Paragominas|Paragua\xE7u|Paragua\xE7u Paulista|Paraibano|Paraibuna|Paraipaba|Parais\xF3polis|Parambu|Paramirim|Paramoti|Paranacity|Paranagu\xE1|Paranaiguara|Paranapanema|Paranapoema|Paranapu\xE3|Paranatama|Paranatinga|Paranava\xED|Parana\xEDba|Parana\xEDta|Paranhos|Paran\xE1|Paran\xE3|Paraopeba|Parapu\xE3|Parari|Paratinga|Paraty|Parauapebas|Parazinho|Para\xED|Para\xEDba do Sul|Para\xEDso|Para\xEDso das \xC1guas|Para\xEDso do Norte|Para\xEDso do Sul|Para\xEDso do Tocantins|Para\xFA|Para\xFAna|Pardinho|Pareci Novo|Parecis|Parelhas|Pariconha|Parintins|Paripiranga|Paripueira|Pariquera-A\xE7u|Parisi|Parnagu\xE1|Parnamirim|Parnarama|Parna\xEDba|Parob\xE9|Par\xE1 de Minas|Passa Quatro|Passa Sete|Passa Tempo|Passa e Fica|Passa-Vinte|Passab\xE9m|Passagem|Passagem Franca|Passagem Franca do Piau\xED|Passira|Passo Fundo|Passo de Camaragibe|Passo de Torres|Passo do Sobrado|Passos|Passos Maia|Pastos Bons|Patis|Pato Bragado|Pato Branco|Patos|Patos de Minas|Patos do Piau\xED|Patroc\xEDnio|Patroc\xEDnio Paulista|Patroc\xEDnio do Muria\xE9|Patu|Paty do Alferes|Pau Brasil|Pau D'Arco|Pau D'Arco do Piau\xED|Pau d'Arco|Pau dos Ferros|Paudalho|Pauini|Paula C\xE2ndido|Paula Freitas|Paulic\xE9ia|Paulino Neves|Paulista|Paulistana|Paulistas|Paulist\xE2nia|Paulo Afonso|Paulo Bento|Paulo Frontin|Paulo Jacinto|Paulo Lopes|Paulo Ramos|Paulo de Faria|Paul\xEDnia|Paverama|Pavussu|Pav\xE3o|Pa\xE7o do Lumiar|Peabiru|Pederneiras|Pedra|Pedra Azul|Pedra Bela|Pedra Bonita|Pedra Branca|Pedra Branca do Amapari|Pedra Dourada|Pedra Grande|Pedra Lavrada|Pedra Mole|Pedra Preta|Pedra do Anta|Pedra do Indai\xE1|Pedralva|Pedran\xF3polis|Pedras Altas|Pedras Grandes|Pedras de Fogo|Pedras de Maria da Cruz|Pedregulho|Pedreira|Pedreiras|Pedrinhas|Pedrinhas Paulista|Pedrin\xF3polis|Pedro Afonso|Pedro Alexandre|Pedro Avelino|Pedro Can\xE1rio|Pedro Gomes|Pedro II|Pedro Laurentino|Pedro Leopoldo|Pedro Os\xF3rio|Pedro R\xE9gis|Pedro Teixeira|Pedro Velho|Pedro de Toledo|Pedro do Ros\xE1rio|Pedr\xE3o|Peixe|Peixe-Boi|Peixoto de Azevedo|Peju\xE7ara|Pelotas|Penaforte|Penalva|Pend\xEAncias|Penedo|Penha|Pentecoste|Pen\xE1polis|Pequeri|Pequi|Pequizeiro|Perdig\xE3o|Perdizes|Perd\xF5es|Pereira Barreto|Pereiras|Pereiro|Peri Mirim|Periquito|Peritiba|Peritor\xF3|Perobal|Perol\xE2ndia|Peru\xEDbe|Pescador|Pescaria Brava|Pesqueira|Petrolina|Petrolina de Goi\xE1s|Petrol\xE2ndia|Petr\xF3polis|Pe\xE7anha|Piacatu|Pianc\xF3|Piat\xE3|Piau|Pia\xE7abu\xE7u|Picada Caf\xE9|Picos|Picu\xED|Piedade|Piedade de Caratinga|Piedade de Ponte Nova|Piedade do Rio Grande|Piedade dos Gerais|Pilar|Pilar de Goi\xE1s|Pilar do Sul|Pil\xE3o Arcado|Pil\xF5es|Pil\xF5ezinhos|Pimenta|Pimenta Bueno|Pimenteiras|Pimenteiras do Oeste|Pindamonhangaba|Pindar\xE9-Mirim|Pinda\xED|Pindoba|Pindoba\xE7u|Pindorama|Pindorama do Tocantins|Pindoretama|Pingo-d'\xC1gua|Pinhais|Pinhal|Pinhal Grande|Pinhal da Serra|Pinhal de S\xE3o Bento|Pinhalzinho|Pinhal\xE3o|Pinheiral|Pinheirinho do Vale|Pinheiro|Pinheiro Machado|Pinheiro Preto|Pinheiros|Pinh\xE3o|Pintadas|Pinto Bandeira|Pint\xF3polis|Pio IX|Pio XII|Piquerobi|Piquet Carneiro|Piquete|Piracaia|Piracanjuba|Piracema|Piracicaba|Piracuruca|Piraju|Pirajuba|Piraju\xED|Pirambu|Piranga|Pirangi|Piranguinho|Pirangu\xE7u|Piranhas|Pirapemas|Pirapetinga|Pirapora|Pirapora do Bom Jesus|Pirapozinho|Pirap\xF3|Piraquara|Piraqu\xEA|Pirassununga|Piratini|Piratininga|Piratuba|Pira\xED|Pira\xED do Norte|Pira\xED do Sul|Pira\xFAba|Piren\xF3polis|Pires Ferreira|Pires do Rio|Piripiri|Pirip\xE1|Piritiba|Pirpirituba|Pitanga|Pitangueiras|Pitangui|Pitimbu|Pium|Piumhi|Pi\xE7arra|Pi\xEAn|Pi\xFAma|Placas|Planaltina|Planaltina do Paran\xE1|Planaltino|Planalto|Planalto Alegre|Planalto da Serra|Planura|Platina|Pl\xE1cido de Castro|Pocinhos|Pocon\xE9|Pocrane|Pojuca|Poloni|Pombal|Pombos|Pomerode|Pomp\xE9ia|Pomp\xE9u|Ponga\xED|Ponta Grossa|Ponta Por\xE3|Ponta de Pedras|Pontal|Pontal do Araguaia|Pontal do Paran\xE1|Pontalina|Pontalinda|Ponte Alta|Ponte Alta do Bom Jesus|Ponte Alta do Norte|Ponte Alta do Tocantins|Ponte Branca|Ponte Nova|Ponte Preta|Ponte Serrada|Pontes Gestal|Pontes e Lacerda|Ponto Belo|Ponto Chique|Ponto Novo|Ponto dos Volantes|Pont\xE3o|Populina|Poranga|Porangaba|Porangatu|Porci\xFAncula|Porecatu|Portalegre|Porteiras|Porteirinha|Porteir\xE3o|Portel|Portel\xE2ndia|Porto|Porto Acre|Porto Alegre|Porto Alegre do Norte|Porto Alegre do Piau\xED|Porto Alegre do Tocantins|Porto Amazonas|Porto Barreiro|Porto Belo|Porto Calvo|Porto Esperidi\xE3o|Porto Estrela|Porto Feliz|Porto Ferreira|Porto Firme|Porto Franco|Porto Grande|Porto Lucena|Porto Mau\xE1|Porto Murtinho|Porto Nacional|Porto Real|Porto Real do Col\xE9gio|Porto Rico|Porto Rico do Maranh\xE3o|Porto Seguro|Porto Uni\xE3o|Porto Velho|Porto Vera Cruz|Porto Vit\xF3ria|Porto Walter|Porto Xavier|Porto da Folha|Porto de Moz|Porto de Pedras|Porto do Mangue|Porto dos Ga\xFAchos|Port\xE3o|Posse|Potengi|Potim|Potiragu\xE1|Potirendaba|Potiretama|Pot\xE9|Pouso Alegre|Pouso Alto|Pouso Novo|Pouso Redondo|Poxor\xE9u|Po\xE1|Po\xE7o Branco|Po\xE7o Dantas|Po\xE7o Fundo|Po\xE7o Redondo|Po\xE7o Verde|Po\xE7o das Antas|Po\xE7o das Trincheiras|Po\xE7o de Jos\xE9 de Moura|Po\xE7os de Caldas|Po\xE7\xE3o|Po\xE7\xE3o de Pedras|Po\xE7\xF5es|Pracinha|Pracu\xFAba|Prado|Prado Ferreira|Prados|Prad\xF3polis|Praia Grande|Praia Norte|Prainha|Pranchita|Prata|Prata do Piau\xED|Pratinha|Prat\xE1polis|Prat\xE2nia|Presidente Alves|Presidente Bernardes|Presidente Castello Branco|Presidente Castelo Branco|Presidente Dutra|Presidente Epit\xE1cio|Presidente Figueiredo|Presidente Get\xFAlio|Presidente Juscelino|Presidente J\xE2nio Quadros|Presidente Kennedy|Presidente Kubitschek|Presidente Lucena|Presidente M\xE9dici|Presidente Nereu|Presidente Oleg\xE1rio|Presidente Prudente|Presidente Sarney|Presidente Tancredo Neves|Presidente Vargas|Presidente Venceslau|Primavera|Primavera de Rond\xF4nia|Primavera do Leste|Primeira Cruz|Primeiro de Maio|Princesa|Princesa Isabel|Professor Jamil|Progresso|Promiss\xE3o|Propri\xE1|Prot\xE1sio Alves|Prudente de Morais|Prudent\xF3polis|Pugmil|Pureza|Putinga|Puxinan\xE3|P\xE3o de A\xE7\xFAcar|P\xE9 de Serra|P\xE9rola|P\xE9rola d'Oeste|Quadra|Quara\xED|Quartel Geral|Quarto Centen\xE1rio|Quatigu\xE1|Quatipuru|Quatis|Quatro Barras|Quatro Irm\xE3os|Quatro Pontes|Quat\xE1|Quebrangulo|Quedas do Igua\xE7u|Queimada Nova|Queimadas|Queimados|Queiroz|Queluz|Queluzito|Quer\xEAncia|Quer\xEAncia do Norte|Quevedos|Quijingue|Quilombo|Quinta do Sol|Quintana|Quinze de Novembro|Quipap\xE1|Quirin\xF3polis|Quissam\xE3|Quitandinha|Quiterian\xF3polis|Quixaba|Quixabeira|Quixab\xE1|Quixad\xE1|Quixel\xF4|Quixeramobim|Quixer\xE9|Rafael Fernandes|Rafael Godeiro|Rafael Jambeiro|Rafard|Ramil\xE2ndia|Rancharia|Rancho Alegre|Rancho Alegre D'Oeste|Rancho Queimado|Raposa|Raposos|Raul Soares|Realeza|Rebou\xE7as|Recife|Recreio|Recursol\xE2ndia|Redentora|Reden\xE7\xE3o|Reden\xE7\xE3o da Serra|Reden\xE7\xE3o do Gurgu\xE9ia|Reduto|Regenera\xE7\xE3o|Regente Feij\xF3|Regin\xF3polis|Registro|Relvado|Remanso|Rem\xEDgio|Renascen\xE7a|Reriutaba|Resende|Resende Costa|Reserva|Reserva do Caba\xE7al|Reserva do Igua\xE7u|Resplendor|Ressaquinha|Restinga|Restinga S\xEAca|Retirol\xE2ndia|Riachinho|Riacho Frio|Riacho da Cruz|Riacho das Almas|Riacho de Santana|Riacho de Santo Ant\xF4nio|Riacho dos Cavalos|Riacho dos Machados|Riachuelo|Riach\xE3o|Riach\xE3o das Neves|Riach\xE3o do Bacamarte|Riach\xE3o do Dantas|Riach\xE3o do Jacu\xEDpe|Riach\xE3o do Po\xE7o|Rialma|Rian\xE1polis|Ribamar Fiquene|Ribas do Rio Pardo|Ribeira|Ribeira do Amparo|Ribeira do Piau\xED|Ribeira do Pombal|Ribeiro Gon\xE7alves|Ribeir\xE3o|Ribeir\xE3o Bonito|Ribeir\xE3o Branco|Ribeir\xE3o Cascalheira|Ribeir\xE3o Claro|Ribeir\xE3o Corrente|Ribeir\xE3o Grande|Ribeir\xE3o Pires|Ribeir\xE3o Preto|Ribeir\xE3o Vermelho|Ribeir\xE3o das Neves|Ribeir\xE3o do Largo|Ribeir\xE3o do Pinhal|Ribeir\xE3o do Sul|Ribeir\xE3o dos \xCDndios|Ribeir\xE3ozinho|Ribeir\xF3polis|Rifaina|Rinc\xE3o|Rin\xF3polis|Rio Acima|Rio Azul|Rio Bananal|Rio Bom|Rio Bonito|Rio Bonito do Igua\xE7u|Rio Branco|Rio Branco do Iva\xED|Rio Branco do Sul|Rio Brilhante|Rio Casca|Rio Claro|Rio Crespo|Rio Doce|Rio Espera|Rio Formoso|Rio Fortuna|Rio Grande|Rio Grande da Serra|Rio Grande do Piau\xED|Rio Largo|Rio Manso|Rio Maria|Rio Negrinho|Rio Negro|Rio Novo|Rio Novo do Sul|Rio Parana\xEDba|Rio Pardo|Rio Pardo de Minas|Rio Piracicaba|Rio Pomba|Rio Preto|Rio Preto da Eva|Rio Quente|Rio Real|Rio Rufino|Rio Sono|Rio Tinto|Rio Verde|Rio Verde de Mato Grosso|Rio Vermelho|Rio da Concei\xE7\xE3o|Rio das Antas|Rio das Flores|Rio das Ostras|Rio das Pedras|Rio de Contas|Rio de Janeiro|Rio do Ant\xF4nio|Rio do Campo|Rio do Fogo|Rio do Oeste|Rio do Pires|Rio do Prado|Rio do Sul|Rio dos Bois|Rio dos Cedros|Rio dos \xCDndios|Riol\xE2ndia|Riozinho|Riqueza|Rit\xE1polis|Riversul|Roca Sales|Rochedo|Rochedo de Minas|Rodeio|Rodeio Bonito|Rodeiro|Rodelas|Rodolfo Fernandes|Rodrigues Alves|Rolador|Rolante|Rolim de Moura|Rol\xE2ndia|Romaria|Romel\xE2ndia|Roncador|Ronda Alta|Rondinha|Rondol\xE2ndia|Rondon|Rondon do Par\xE1|Rondon\xF3polis|Roque Gonzales|Rorain\xF3polis|Rosana|Roseira|Ros\xE1rio|Ros\xE1rio Oeste|Ros\xE1rio da Limeira|Ros\xE1rio do Catete|Ros\xE1rio do Iva\xED|Ros\xE1rio do Sul|Roteiro|Rubelita|Rubiataba|Rubim|Rubin\xE9ia|Rubi\xE1cea|Rur\xF3polis|Russas|Ruy Barbosa|Sabar\xE1|Sabino|Sabin\xF3polis|Saboeiro|Sab\xE1udia|Sacramento|Sagrada Fam\xEDlia|Sagres|Sair\xE9|Saldanha Marinho|Sales|Sales Oliveira|Sales\xF3polis|Salete|Salgadinho|Salgado|Salgado Filho|Salgado de S\xE3o F\xE9lix|Salgueiro|Salinas|Salinas da Margarida|Salin\xF3polis|Salitre|Salmour\xE3o|Salo\xE1|Saltinho|Salto|Salto Grande|Salto Veloso|Salto da Divisa|Salto de Pirapora|Salto do C\xE9u|Salto do Itarar\xE9|Salto do Jacu\xED|Salto do Lontra|Salvador|Salvador das Miss\xF5es|Salvador do Sul|Salvaterra|Samba\xEDba|Sampaio|Sananduva|Sanclerl\xE2ndia|Sandol\xE2ndia|Sandovalina|Sang\xE3o|Sanhar\xF3|Sant'Ana do Livramento|Santa Ad\xE9lia|Santa Albertina|Santa Am\xE9lia|Santa Branca|Santa Br\xEDgida|Santa B\xE1rbara|Santa B\xE1rbara d'Oeste|Santa B\xE1rbara de Goi\xE1s|Santa B\xE1rbara do Leste|Santa B\xE1rbara do Monte Verde|Santa B\xE1rbara do Par\xE1|Santa B\xE1rbara do Sul|Santa B\xE1rbara do Tug\xFArio|Santa Carmem|Santa Cec\xEDlia|Santa Cec\xEDlia do Pav\xE3o|Santa Cec\xEDlia do Sul|Santa Clara d'Oeste|Santa Clara do Sul|Santa Cruz|Santa Cruz Cabr\xE1lia|Santa Cruz da Baixa Verde|Santa Cruz da Concei\xE7\xE3o|Santa Cruz da Esperan\xE7a|Santa Cruz da Vit\xF3ria|Santa Cruz das Palmeiras|Santa Cruz de Goi\xE1s|Santa Cruz de Minas|Santa Cruz de Monte Castelo|Santa Cruz de Salinas|Santa Cruz do Arari|Santa Cruz do Capibaribe|Santa Cruz do Escalvado|Santa Cruz do Piau\xED|Santa Cruz do Rio Pardo|Santa Cruz do Sul|Santa Cruz do Xingu|Santa Cruz dos Milagres|Santa Efig\xEAnia de Minas|Santa Ernestina|Santa Filomena|Santa Filomena do Maranh\xE3o|Santa F\xE9|Santa F\xE9 de Goi\xE1s|Santa F\xE9 de Minas|Santa F\xE9 do Araguaia|Santa F\xE9 do Sul|Santa Gertrudes|Santa Helena|Santa Helena de Goi\xE1s|Santa Helena de Minas|Santa In\xEAs|Santa Isabel|Santa Isabel do Iva\xED|Santa Isabel do Rio Negro|Santa Izabel do Oeste|Santa Izabel do Par\xE1|Santa Juliana|Santa Leopoldina|Santa Luz|Santa Luzia|Santa Luzia D'Oeste|Santa Luzia do Itanhy|Santa Luzia do Norte|Santa Luzia do Paru\xE1|Santa Luzia do Par\xE1|Santa L\xFAcia|Santa Margarida|Santa Margarida do Sul|Santa Maria|Santa Maria Madalena|Santa Maria da Boa Vista|Santa Maria da Serra|Santa Maria da Vit\xF3ria|Santa Maria das Barreiras|Santa Maria de Itabira|Santa Maria de Jetib\xE1|Santa Maria do Cambuc\xE1|Santa Maria do Herval|Santa Maria do Oeste|Santa Maria do Par\xE1|Santa Maria do Salto|Santa Maria do Sua\xE7u\xED|Santa Maria do Tocantins|Santa Mariana|Santa Mercedes|Santa M\xF4nica|Santa Quit\xE9ria|Santa Quit\xE9ria do Maranh\xE3o|Santa Rita|Santa Rita d'Oeste|Santa Rita de Caldas|Santa Rita de C\xE1ssia|Santa Rita de Ibitipoca|Santa Rita de Jacutinga|Santa Rita de Minas|Santa Rita do Araguaia|Santa Rita do Itueto|Santa Rita do Novo Destino|Santa Rita do Pardo|Santa Rita do Passa Quatro|Santa Rita do Sapuca\xED|Santa Rita do Tocantins|Santa Rita do Trivelato|Santa Rosa|Santa Rosa da Serra|Santa Rosa de Goi\xE1s|Santa Rosa de Lima|Santa Rosa de Viterbo|Santa Rosa do Piau\xED|Santa Rosa do Purus|Santa Rosa do Sul|Santa Rosa do Tocantins|Santa Salete|Santa Teresa|Santa Teresinha|Santa Tereza|Santa Tereza de Goi\xE1s|Santa Tereza do Oeste|Santa Tereza do Tocantins|Santa Terezinha|Santa Terezinha de Goi\xE1s|Santa Terezinha de Itaipu|Santa Terezinha do Progresso|Santa Terezinha do Tocantins|Santa Vit\xF3ria|Santa Vit\xF3ria do Palmar|Santaluz|Santana|Santana da Boa Vista|Santana da Ponte Pensa|Santana da Vargem|Santana de Cataguases|Santana de Mangueira|Santana de Parna\xEDba|Santana de Pirapama|Santana do Acara\xFA|Santana do Araguaia|Santana do Cariri|Santana do Deserto|Santana do Garamb\xE9u|Santana do Ipanema|Santana do Itarar\xE9|Santana do Jacar\xE9|Santana do Manhua\xE7u|Santana do Maranh\xE3o|Santana do Matos|Santana do Munda\xFA|Santana do Para\xEDso|Santana do Piau\xED|Santana do Riacho|Santana do Serid\xF3|Santana do S\xE3o Francisco|Santana dos Garrotes|Santana dos Montes|Santan\xF3polis|Santar\xE9m|Santar\xE9m Novo|Santiago|Santiago do Sul|Santo Afonso|Santo Amaro|Santo Amaro da Imperatriz|Santo Amaro das Brotas|Santo Amaro do Maranh\xE3o|Santo Anast\xE1cio|Santo Andr\xE9|Santo Ant\xF4nio|Santo Ant\xF4nio da Alegria|Santo Ant\xF4nio da Barra|Santo Ant\xF4nio da Patrulha|Santo Ant\xF4nio da Platina|Santo Ant\xF4nio das Miss\xF5es|Santo Ant\xF4nio de Goi\xE1s|Santo Ant\xF4nio de Jesus|Santo Ant\xF4nio de Lisboa|Santo Ant\xF4nio de Posse|Santo Ant\xF4nio de P\xE1dua|Santo Ant\xF4nio do Amparo|Santo Ant\xF4nio do Aracangu\xE1|Santo Ant\xF4nio do Aventureiro|Santo Ant\xF4nio do Caiu\xE1|Santo Ant\xF4nio do Descoberto|Santo Ant\xF4nio do Grama|Santo Ant\xF4nio do Itamb\xE9|Santo Ant\xF4nio do I\xE7\xE1|Santo Ant\xF4nio do Jacinto|Santo Ant\xF4nio do Jardim|Santo Ant\xF4nio do Leste|Santo Ant\xF4nio do Leverger|Santo Ant\xF4nio do Monte|Santo Ant\xF4nio do Palma|Santo Ant\xF4nio do Para\xEDso|Santo Ant\xF4nio do Pinhal|Santo Ant\xF4nio do Planalto|Santo Ant\xF4nio do Retiro|Santo Ant\xF4nio do Rio Abaixo|Santo Ant\xF4nio do Sudoeste|Santo Ant\xF4nio do Tau\xE1|Santo Ant\xF4nio dos Lopes|Santo Ant\xF4nio dos Milagres|Santo Augusto|Santo Cristo|Santo Est\xEAv\xE3o|Santo Expedito|Santo Expedito do Sul|Santo Hip\xF3lito|Santo In\xE1cio|Santo In\xE1cio do Piau\xED|Santo \xC2ngelo|Santos|Santos Dumont|Sant\xF3polis do Aguape\xED|Sapea\xE7u|Sapezal|Sapiranga|Sapopema|Sapucaia|Sapucaia do Sul|Sapuca\xED-Mirim|Sap\xE9|Saquarema|Sarandi|Sarapu\xED|Sardo\xE1|Sarutai\xE1|Sarzedo|Satuba|Satubinha|Saubara|Saudade do Igua\xE7u|Saudades|Sa\xFAde|Schroeder|Seabra|Seara|Sebastian\xF3polis do Sul|Sebasti\xE3o Barros|Sebasti\xE3o Laranjeiras|Sebasti\xE3o Leal|Seberi|Sede Nova|Segredo|Selbach|Selv\xEDria|Sem-Peixe|Sena Madureira|Senador Alexandre Costa|Senador Amaral|Senador Canedo|Senador Cortes|Senador El\xF3i de Souza|Senador Firmino|Senador Georgino Avelino|Senador Guiomard|Senador Jos\xE9 Bento|Senador Jos\xE9 Porf\xEDrio|Senador La Rocque|Senador Modestino Gon\xE7alves|Senador Pompeu|Senador Rui Palmeira|Senador Salgado Filho|Senador S\xE1|Seng\xE9s|Senhor do Bonfim|Senhora de Oliveira|Senhora do Porto|Senhora dos Rem\xE9dios|Sentinela do Sul|Sento S\xE9|Serafina Corr\xEAa|Sericita|Seringueiras|Seritinga|Serop\xE9dica|Serra|Serra Alta|Serra Azul|Serra Azul de Minas|Serra Branca|Serra Caiada|Serra Dourada|Serra Grande|Serra Negra|Serra Negra do Norte|Serra Nova Dourada|Serra Preta|Serra Redonda|Serra Talhada|Serra da Raiz|Serra da Saudade|Serra de S\xE3o Bento|Serra do Mel|Serra do Navio|Serra do Ramalho|Serra do Salitre|Serra dos Aimor\xE9s|Serrana|Serrania|Serrano do Maranh\xE3o|Serranos|Serran\xF3polis|Serran\xF3polis de Minas|Serran\xF3polis do Igua\xE7u|Serraria|Serrinha|Serrinha dos Pintos|Serrita|Serro|Serrol\xE2ndia|Sertaneja|Sertan\xF3polis|Sert\xE2nia|Sert\xE3o|Sert\xE3o Santana|Sert\xE3ozinho|Sete Barras|Sete Lagoas|Sete Quedas|Sete de Setembro|Setubinha|Severiano Melo|Severiano de Almeida|Sever\xEDnia|Sider\xF3polis|Sidrol\xE2ndia|Sigefredo Pacheco|Silva Jardim|Silvan\xF3polis|Silveira Martins|Silveiras|Silveir\xE2nia|Silves|Silvian\xF3polis|Silv\xE2nia|Simol\xE2ndia|Simon\xE9sia|Simpl\xEDcio Mendes|Sim\xE3o Dias|Sim\xE3o Pereira|Sim\xF5es|Sim\xF5es Filho|Sinimbu|Sinop|Siqueira Campos|Sirinha\xE9m|Siriri|Sobradinho|Sobrado|Sobral|Sobr\xE1lia|Socorro|Socorro do Piau\xED|Soledade|Soledade de Minas|Solid\xE3o|Solon\xF3pole|Sol\xE2nea|Sombrio|Sonora|Sooretama|Sorocaba|Sorriso|Soss\xEAgo|Soure|Sousa|Souto Soares|Sucupira|Sucupira do Norte|Sucupira do Riach\xE3o|Sud Mennucci|Sul Brasil|Sulina|Sumar\xE9|Sumidouro|Sum\xE9|Surubim|Sussuapara|Suzano|Suzan\xE1polis|S\xE1tiro Dias|S\xE3o Benedito|S\xE3o Benedito do Rio Preto|S\xE3o Benedito do Sul|S\xE3o Bentinho|S\xE3o Bento|S\xE3o Bento Abade|S\xE3o Bento do Norte|S\xE3o Bento do Sapuca\xED|S\xE3o Bento do Sul|S\xE3o Bento do Tocantins|S\xE3o Bento do Trair\xED|S\xE3o Bento do Una|S\xE3o Bernardino|S\xE3o Bernardo|S\xE3o Bernardo do Campo|S\xE3o Bonif\xE1cio|S\xE3o Borja|S\xE3o Braz do Piau\xED|S\xE3o Br\xE1s|S\xE3o Br\xE1s do Sua\xE7u\xED|S\xE3o Caetano|S\xE3o Caetano de Odivelas|S\xE3o Caetano do Sul|S\xE3o Carlos|S\xE3o Carlos do Iva\xED|S\xE3o Cristov\xE3o do Sul|S\xE3o Crist\xF3v\xE3o|S\xE3o Desid\xE9rio|S\xE3o Domingos|S\xE3o Domingos das Dores|S\xE3o Domingos do Araguaia|S\xE3o Domingos do Azeit\xE3o|S\xE3o Domingos do Capim|S\xE3o Domingos do Cariri|S\xE3o Domingos do Maranh\xE3o|S\xE3o Domingos do Norte|S\xE3o Domingos do Prata|S\xE3o Domingos do Sul|S\xE3o Felipe|S\xE3o Felipe D'Oeste|S\xE3o Fernando|S\xE3o Fid\xE9lis|S\xE3o Francisco|S\xE3o Francisco de Assis|S\xE3o Francisco de Assis do Piau\xED|S\xE3o Francisco de Goi\xE1s|S\xE3o Francisco de Itabapoana|S\xE3o Francisco de Paula|S\xE3o Francisco de Sales|S\xE3o Francisco do Brej\xE3o|S\xE3o Francisco do Conde|S\xE3o Francisco do Gl\xF3ria|S\xE3o Francisco do Guapor\xE9|S\xE3o Francisco do Maranh\xE3o|S\xE3o Francisco do Oeste|S\xE3o Francisco do Par\xE1|S\xE3o Francisco do Piau\xED|S\xE3o Francisco do Sul|S\xE3o F\xE9lix|S\xE3o F\xE9lix de Balsas|S\xE3o F\xE9lix de Minas|S\xE3o F\xE9lix do Araguaia|S\xE3o F\xE9lix do Coribe|S\xE3o F\xE9lix do Piau\xED|S\xE3o F\xE9lix do Tocantins|S\xE3o F\xE9lix do Xingu|S\xE3o Gabriel|S\xE3o Gabriel da Cachoeira|S\xE3o Gabriel da Palha|S\xE3o Gabriel do Oeste|S\xE3o Geraldo|S\xE3o Geraldo da Piedade|S\xE3o Geraldo do Araguaia|S\xE3o Geraldo do Baixio|S\xE3o Gon\xE7alo|S\xE3o Gon\xE7alo do Abaet\xE9|S\xE3o Gon\xE7alo do Amarante|S\xE3o Gon\xE7alo do Gurgu\xE9ia|S\xE3o Gon\xE7alo do Par\xE1|S\xE3o Gon\xE7alo do Piau\xED|S\xE3o Gon\xE7alo do Rio Abaixo|S\xE3o Gon\xE7alo do Rio Preto|S\xE3o Gon\xE7alo do Sapuca\xED|S\xE3o Gon\xE7alo dos Campos|S\xE3o Gotardo|S\xE3o Jer\xF4nimo|S\xE3o Jer\xF4nimo da Serra|S\xE3o Joaquim|S\xE3o Joaquim da Barra|S\xE3o Joaquim de Bicas|S\xE3o Joaquim do Monte|S\xE3o Jorge|S\xE3o Jorge d'Oeste|S\xE3o Jorge do Iva\xED|S\xE3o Jorge do Patroc\xEDnio|S\xE3o Jos\xE9|S\xE3o Jos\xE9 da Barra|S\xE3o Jos\xE9 da Bela Vista|S\xE3o Jos\xE9 da Boa Vista|S\xE3o Jos\xE9 da Coroa Grande|S\xE3o Jos\xE9 da Lagoa Tapada|S\xE3o Jos\xE9 da Laje|S\xE3o Jos\xE9 da Lapa|S\xE3o Jos\xE9 da Safira|S\xE3o Jos\xE9 da Tapera|S\xE3o Jos\xE9 da Varginha|S\xE3o Jos\xE9 da Vit\xF3ria|S\xE3o Jos\xE9 das Miss\xF5es|S\xE3o Jos\xE9 das Palmeiras|S\xE3o Jos\xE9 de Caiana|S\xE3o Jos\xE9 de Espinharas|S\xE3o Jos\xE9 de Mipibu|S\xE3o Jos\xE9 de Piranhas|S\xE3o Jos\xE9 de Princesa|S\xE3o Jos\xE9 de Ribamar|S\xE3o Jos\xE9 de Ub\xE1|S\xE3o Jos\xE9 do Alegre|S\xE3o Jos\xE9 do Barreiro|S\xE3o Jos\xE9 do Belmonte|S\xE3o Jos\xE9 do Bonfim|S\xE3o Jos\xE9 do Brejo do Cruz|S\xE3o Jos\xE9 do Cal\xE7ado|S\xE3o Jos\xE9 do Campestre|S\xE3o Jos\xE9 do Cedro|S\xE3o Jos\xE9 do Cerrito|S\xE3o Jos\xE9 do Divino|S\xE3o Jos\xE9 do Egito|S\xE3o Jos\xE9 do Goiabal|S\xE3o Jos\xE9 do Herval|S\xE3o Jos\xE9 do Hort\xEAncio|S\xE3o Jos\xE9 do Inhacor\xE1|S\xE3o Jos\xE9 do Jacuri|S\xE3o Jos\xE9 do Jacu\xEDpe|S\xE3o Jos\xE9 do Mantimento|S\xE3o Jos\xE9 do Norte|S\xE3o Jos\xE9 do Ouro|S\xE3o Jos\xE9 do Peixe|S\xE3o Jos\xE9 do Piau\xED|S\xE3o Jos\xE9 do Povo|S\xE3o Jos\xE9 do Rio Claro|S\xE3o Jos\xE9 do Rio Pardo|S\xE3o Jos\xE9 do Rio Preto|S\xE3o Jos\xE9 do Sabugi|S\xE3o Jos\xE9 do Serid\xF3|S\xE3o Jos\xE9 do Sul|S\xE3o Jos\xE9 do Vale do Rio Preto|S\xE3o Jos\xE9 do Xingu|S\xE3o Jos\xE9 dos Ausentes|S\xE3o Jos\xE9 dos Bas\xEDlios|S\xE3o Jos\xE9 dos Campos|S\xE3o Jos\xE9 dos Cordeiros|S\xE3o Jos\xE9 dos Pinhais|S\xE3o Jos\xE9 dos Quatro Marcos|S\xE3o Jos\xE9 dos Ramos|S\xE3o Jo\xE3o|S\xE3o Jo\xE3o Batista|S\xE3o Jo\xE3o Batista do Gl\xF3ria|S\xE3o Jo\xE3o Evangelista|S\xE3o Jo\xE3o Nepomuceno|S\xE3o Jo\xE3o d'Alian\xE7a|S\xE3o Jo\xE3o da Baliza|S\xE3o Jo\xE3o da Barra|S\xE3o Jo\xE3o da Boa Vista|S\xE3o Jo\xE3o da Canabrava|S\xE3o Jo\xE3o da Fronteira|S\xE3o Jo\xE3o da Lagoa|S\xE3o Jo\xE3o da Mata|S\xE3o Jo\xE3o da Para\xFAna|S\xE3o Jo\xE3o da Ponta|S\xE3o Jo\xE3o da Ponte|S\xE3o Jo\xE3o da Serra|S\xE3o Jo\xE3o da Urtiga|S\xE3o Jo\xE3o da Varjota|S\xE3o Jo\xE3o das Duas Pontes|S\xE3o Jo\xE3o das Miss\xF5es|S\xE3o Jo\xE3o de Iracema|S\xE3o Jo\xE3o de Meriti|S\xE3o Jo\xE3o de Pirabas|S\xE3o Jo\xE3o del Rei|S\xE3o Jo\xE3o do Araguaia|S\xE3o Jo\xE3o do Arraial|S\xE3o Jo\xE3o do Caiu\xE1|S\xE3o Jo\xE3o do Cariri|S\xE3o Jo\xE3o do Car\xFA|S\xE3o Jo\xE3o do Itaperi\xFA|S\xE3o Jo\xE3o do Iva\xED|S\xE3o Jo\xE3o do Jaguaribe|S\xE3o Jo\xE3o do Manhua\xE7u|S\xE3o Jo\xE3o do Manteninha|S\xE3o Jo\xE3o do Oeste|S\xE3o Jo\xE3o do Oriente|S\xE3o Jo\xE3o do Pacu\xED|S\xE3o Jo\xE3o do Para\xEDso|S\xE3o Jo\xE3o do Pau d'Alho|S\xE3o Jo\xE3o do Piau\xED|S\xE3o Jo\xE3o do Pol\xEAsine|S\xE3o Jo\xE3o do Rio do Peixe|S\xE3o Jo\xE3o do Sabugi|S\xE3o Jo\xE3o do Soter|S\xE3o Jo\xE3o do Sul|S\xE3o Jo\xE3o do Tigre|S\xE3o Jo\xE3o do Triunfo|S\xE3o Jo\xE3o dos Patos|S\xE3o Juli\xE3o|S\xE3o Leopoldo|S\xE3o Louren\xE7o|S\xE3o Louren\xE7o da Mata|S\xE3o Louren\xE7o da Serra|S\xE3o Louren\xE7o do Oeste|S\xE3o Louren\xE7o do Piau\xED|S\xE3o Louren\xE7o do Sul|S\xE3o Ludgero|S\xE3o Luis do Piau\xED|S\xE3o Luiz|S\xE3o Luiz Gonzaga|S\xE3o Luiz do Norte|S\xE3o Luiz do Paraitinga|S\xE3o Lu\xEDs|S\xE3o Lu\xEDs Gonzaga do Maranh\xE3o|S\xE3o Lu\xEDs de Montes Belos|S\xE3o Lu\xEDs do Curu|S\xE3o Lu\xEDs do Quitunde|S\xE3o Mamede|S\xE3o Manoel do Paran\xE1|S\xE3o Manuel|S\xE3o Marcos|S\xE3o Martinho|S\xE3o Martinho da Serra|S\xE3o Mateus|S\xE3o Mateus do Maranh\xE3o|S\xE3o Mateus do Sul|S\xE3o Miguel|S\xE3o Miguel Arcanjo|S\xE3o Miguel da Baixa Grande|S\xE3o Miguel da Boa Vista|S\xE3o Miguel das Matas|S\xE3o Miguel das Miss\xF5es|S\xE3o Miguel de Taipu|S\xE3o Miguel do Aleixo|S\xE3o Miguel do Anta|S\xE3o Miguel do Araguaia|S\xE3o Miguel do Fidalgo|S\xE3o Miguel do Gostoso|S\xE3o Miguel do Guam\xE1|S\xE3o Miguel do Guapor\xE9|S\xE3o Miguel do Igua\xE7u|S\xE3o Miguel do Oeste|S\xE3o Miguel do Passa Quatro|S\xE3o Miguel do Tapuio|S\xE3o Miguel do Tocantins|S\xE3o Miguel dos Campos|S\xE3o Miguel dos Milagres|S\xE3o Nicolau|S\xE3o Patr\xEDcio|S\xE3o Paulo|S\xE3o Paulo das Miss\xF5es|S\xE3o Paulo de Oliven\xE7a|S\xE3o Paulo do Potengi|S\xE3o Pedro|S\xE3o Pedro da Aldeia|S\xE3o Pedro da Cipa|S\xE3o Pedro da Serra|S\xE3o Pedro da Uni\xE3o|S\xE3o Pedro da \xC1gua Branca|S\xE3o Pedro das Miss\xF5es|S\xE3o Pedro de Alc\xE2ntara|S\xE3o Pedro do Buti\xE1|S\xE3o Pedro do Igua\xE7u|S\xE3o Pedro do Iva\xED|S\xE3o Pedro do Paran\xE1|S\xE3o Pedro do Piau\xED|S\xE3o Pedro do Sua\xE7u\xED|S\xE3o Pedro do Sul|S\xE3o Pedro do Turvo|S\xE3o Pedro dos Crentes|S\xE3o Pedro dos Ferros|S\xE3o Rafael|S\xE3o Raimundo Nonato|S\xE3o Raimundo das Mangabeiras|S\xE3o Raimundo do Doca Bezerra|S\xE3o Roberto|S\xE3o Rom\xE3o|S\xE3o Roque|S\xE3o Roque de Minas|S\xE3o Roque do Cana\xE3|S\xE3o Salvador do Tocantins|S\xE3o Sebasti\xE3o|S\xE3o Sebasti\xE3o da Amoreira|S\xE3o Sebasti\xE3o da Bela Vista|S\xE3o Sebasti\xE3o da Boa Vista|S\xE3o Sebasti\xE3o da Grama|S\xE3o Sebasti\xE3o da Vargem Alegre|S\xE3o Sebasti\xE3o de Lagoa de Ro\xE7a|S\xE3o Sebasti\xE3o do Alto|S\xE3o Sebasti\xE3o do Anta|S\xE3o Sebasti\xE3o do Ca\xED|S\xE3o Sebasti\xE3o do Maranh\xE3o|S\xE3o Sebasti\xE3o do Oeste|S\xE3o Sebasti\xE3o do Para\xEDso|S\xE3o Sebasti\xE3o do Pass\xE9|S\xE3o Sebasti\xE3o do Rio Preto|S\xE3o Sebasti\xE3o do Rio Verde|S\xE3o Sebasti\xE3o do Tocantins|S\xE3o Sebasti\xE3o do Uatum\xE3|S\xE3o Sebasti\xE3o do Umbuzeiro|S\xE3o Sep\xE9|S\xE3o Sim\xE3o|S\xE3o Thom\xE9 das Letras|S\xE3o Tiago|S\xE3o Tom\xE1s de Aquino|S\xE3o Tom\xE9|S\xE3o Valentim|S\xE3o Valentim do Sul|S\xE3o Val\xE9rio|S\xE3o Val\xE9rio do Sul|S\xE3o Vendelino|S\xE3o Vicente|S\xE3o Vicente Ferrer|S\xE3o Vicente de Minas|S\xE3o Vicente do Serid\xF3|S\xE3o Vicente do Sul|S\xE9rio|S\xEDtio Novo|S\xEDtio Novo do Tocantins|S\xEDtio d'Abadia|S\xEDtio do Mato|S\xEDtio do Quinto|Tabapor\xE3|Tabapu\xE3|Tabatinga|Taba\xED|Tabira|Tabocas do Brejo Velho|Taboleiro Grande|Tabo\xE3o da Serra|Tabuleiro|Tabuleiro do Norte|Tacaimb\xF3|Tacaratu|Taciba|Tacima|Tacuru|Taguatinga|Tagua\xED|Taia\xE7u|Tail\xE2ndia|Taiobeiras|Taipas do Tocantins|Taipu|Tai\xF3|Tai\xFAva|Talism\xE3|Tamandar\xE9|Tamarana|Tamba\xFA|Tamboara|Tamboril|Tamboril do Piau\xED|Tanabi|Tangar\xE1|Tangar\xE1 da Serra|Tangu\xE1|Tanha\xE7u|Tanque Novo|Tanque d'Arca|Tanque do Piau\xED|Tanquinho|Taparuba|Tapau\xE1|Tapejara|Tapera|Tapero\xE1|Tapes|Tapira|Tapiramut\xE1|Tapiratiba|Tapira\xED|Tapurah|Taquara|Taquaral|Taquaral de Goi\xE1s|Taquarana|Taquara\xE7u de Minas|Taquari|Taquaritinga|Taquaritinga do Norte|Taquarituba|Taquariva\xED|Taquarussu|Taquaru\xE7u do Sul|Tarabai|Tarauac\xE1|Tarrafas|Tartarugalzinho|Tarumirim|Tarum\xE3|Tasso Fragoso|Tatu\xED|Taubat\xE9|Tau\xE1|Tavares|Tef\xE9|Teixeira|Teixeira Soares|Teixeira de Freitas|Teixeiras|Teixeir\xF3polis|Tejup\xE1|Teju\xE7uoca|Telha|Tel\xEAmaco Borba|Tenente Ananias|Tenente Laurentino Cruz|Tenente Portela|Ten\xF3rio|Teodoro Sampaio|Teofil\xE2ndia|Teol\xE2ndia|Teot\xF4nio Vilela|Terenos|Teresina|Teresina de Goi\xE1s|Teres\xF3polis|Terezinha|Terez\xF3polis de Goi\xE1s|Terra Alta|Terra Boa|Terra Nova|Terra Nova do Norte|Terra Rica|Terra Roxa|Terra Santa|Terra de Areia|Tesouro|Teut\xF4nia|Te\xF3filo Otoni|Theobroma|Tiangu\xE1|Tibagi|Tibau|Tibau do Sul|Tiet\xEA|Tigrinhos|Tijucas|Tijucas do Sul|Timba\xFAba|Timba\xFAba dos Batistas|Timbiras|Timburi|Timb\xE9 do Sul|Timb\xF3|Timb\xF3 Grande|Timon|Tim\xF3teo|Tio Hugo|Tiradentes|Tiradentes do Sul|Tiros|Tobias Barreto|Tocantins|Tocantin\xF3polis|Tocant\xEDnia|Tocos do Moji|Toledo|Tomar do Geru|Tomazina|Tombos|Tom\xE9-A\xE7u|Tonantins|Toritama|Torixor\xE9u|Toropi|Torre de Pedra|Torres|Torrinha|Touros|Trabiju|Tracuateua|Tracunha\xE9m|Traipu|Trairi|Trair\xE3o|Trajano de Moraes|Tramanda\xED|Travesseiro|Tremedal|Trememb\xE9|Treviso|Treze T\xEDlias|Treze de Maio|Trindade|Trindade do Sul|Triunfo|Triunfo Potiguar|Trizidela do Vale|Trombas|Trombudo Central|Tr\xEAs Arroios|Tr\xEAs Barras|Tr\xEAs Barras do Paran\xE1|Tr\xEAs Cachoeiras|Tr\xEAs Cora\xE7\xF5es|Tr\xEAs Coroas|Tr\xEAs Forquilhas|Tr\xEAs Fronteiras|Tr\xEAs Lagoas|Tr\xEAs Marias|Tr\xEAs Palmeiras|Tr\xEAs Passos|Tr\xEAs Pontas|Tr\xEAs Ranchos|Tr\xEAs Rios|Tr\xEAs de Maio|Tubar\xE3o|Tucano|Tucum\xE3|Tucunduva|Tucuru\xED|Tufil\xE2ndia|Tuiuti|Tumiritinga|Tunas|Tunas do Paran\xE1|Tuneiras do Oeste|Tuntum|Tun\xE1polis|Tupaciguara|Tupanatinga|Tupanci do Sul|Tupanciret\xE3|Tupandi|Tuparendi|Tuparetama|Tupi Paulista|Tupirama|Tupiratins|Tup\xE3|Tup\xE3ssi|Turia\xE7u|Turil\xE2ndia|Turi\xFAba|Turmalina|Tururu|Turu\xE7u|Turvel\xE2ndia|Turvo|Turvol\xE2ndia|Turv\xE2nia|Tut\xF3ia|Uarini|Uau\xE1|Ubaitaba|Ubajara|Ubaporanga|Ubarana|Ubatuba|Ubat\xE3|Uba\xED|Uba\xEDra|Uberaba|Uberl\xE2ndia|Ubirajara|Ubirat\xE3|Ubiretama|Ub\xE1|Uchoa|Uiba\xED|Uiramut\xE3|Uirapuru|Uira\xFAna|Ulian\xF3polis|Umari|Umarizal|Umba\xFAba|Umburanas|Umburatiba|Umbuzeiro|Umirim|Umuarama|Una|Una\xED|Uniflor|Unistalda|Uni\xE3o|Uni\xE3o Paulista|Uni\xE3o da Serra|Uni\xE3o da Vit\xF3ria|Uni\xE3o de Minas|Uni\xE3o do Oeste|Uni\xE3o do Sul|Uni\xE3o dos Palmares|Upanema|Urandi|Ura\xED|Urbano Santos|Uru|Uruana|Uruana de Minas|Uruar\xE1|Urua\xE7u|Urubici|Uruburetama|Urucar\xE1|Urucuia|Urucurituba|Uruc\xE2nia|Uruguaiana|Uruoca|Urupema|Urup\xE1|Urup\xEAs|Urussanga|Uruta\xED|Uru\xE7uca|Uru\xE7u\xED|Ur\xE2nia|Utinga|Vacaria|Vale Real|Vale Verde|Vale de S\xE3o Domingos|Vale do Anari|Vale do Para\xEDso|Vale do Sol|Valente|Valentim Gentil|Valen\xE7a|Valen\xE7a do Piau\xED|Valinhos|Valpara\xEDso|Valpara\xEDso de Goi\xE1s|Vanini|Vargem|Vargem Alegre|Vargem Alta|Vargem Bonita|Vargem Grande|Vargem Grande Paulista|Vargem Grande do Rio Pardo|Vargem Grande do Sul|Varge\xE3o|Varginha|Varjota|Varj\xE3o|Varj\xE3o de Minas|Varre-Sai|Varzedo|Varzel\xE2ndia|Vassouras|Vazante|Venda Nova do Imigrante|Venha-Ver|Ventania|Venturosa|Ven\xE2ncio Aires|Vera|Vera Cruz|Vera Cruz do Oeste|Vera Mendes|Veran\xF3polis|Verdejante|Verdel\xE2ndia|Vereda|Veredinha|Vermelho Novo|Vertente do L\xE9rio|Vertentes|Ver\xEA|Ver\xEDssimo|Vespasiano|Vespasiano Corr\xEAa|Viadutos|Viam\xE3o|Viana|Vian\xF3polis|Vicente Dutra|Vicentina|Vicentin\xF3polis|Victor Graeff|Vic\xEAncia|Vidal Ramos|Videira|Vieiras|Vieir\xF3polis|Vigia|Vila Bela da Sant\xEDssima Trindade|Vila Boa|Vila Flor|Vila Flores|Vila L\xE2ngaro|Vila Maria|Vila Nova do Piau\xED|Vila Nova do Sul|Vila Nova dos Mart\xEDrios|Vila Pav\xE3o|Vila Prop\xEDcio|Vila Rica|Vila Val\xE9rio|Vila Velha|Vilhena|Vinhedo|Viradouro|Virgem da Lapa|Virgin\xF3polis|Virgol\xE2ndia|Virg\xEDnia|Virmond|Visconde do Rio Branco|Viseu|Vista Alegre|Vista Alegre do Alto|Vista Alegre do Prata|Vista Ga\xFAcha|Vista Serrana|Vitor Meireles|Vitorino|Vitorino Freire|Vit\xF3ria|Vit\xF3ria Brasil|Vit\xF3ria da Conquista|Vit\xF3ria das Miss\xF5es|Vit\xF3ria de Santo Ant\xE3o|Vit\xF3ria do Jari|Vit\xF3ria do Mearim|Vit\xF3ria do Xingu|Vi\xE7osa|Vi\xE7osa do Cear\xE1|Volta Grande|Volta Redonda|Votorantim|Votuporanga|V\xE1rzea|V\xE1rzea Alegre|V\xE1rzea Branca|V\xE1rzea Grande|V\xE1rzea Nova|V\xE1rzea Paulista|V\xE1rzea da Palma|V\xE1rzea da Ro\xE7a|V\xE1rzea do Po\xE7o|Wagner|Wall Ferraz|Wanderley|Wanderl\xE2ndia|Wenceslau Braz|Wenceslau Guimar\xE3es|Westf\xE1lia|Witmarsum|Xambio\xE1|Xambr\xEA|Xangri-l\xE1|Xanxer\xEA|Xapuri|Xavantina|Xaxim|Xex\xE9u|Xinguara|Xique-Xique|Zabel\xEA|Zacarias|Zort\xE9a|Z\xE9 Doca|\xC1gua Azul do Norte|\xC1gua Boa|\xC1gua Branca|\xC1gua Clara|\xC1gua Comprida|\xC1gua Doce|\xC1gua Doce do Maranh\xE3o|\xC1gua Doce do Norte|\xC1gua Fria|\xC1gua Fria de Goi\xE1s|\xC1gua Limpa|\xC1gua Nova|\xC1gua Preta|\xC1gua Santa|\xC1guas Belas|\xC1guas Formosas|\xC1guas Frias|\xC1guas Lindas de Goi\xE1s|\xC1guas Mornas|\xC1guas Vermelhas|\xC1guas da Prata|\xC1guas de Chapec\xF3|\xC1guas de Lind\xF3ia|\xC1guas de Santa B\xE1rbara|\xC1guas de S\xE3o Pedro|\xC1guia Branca|\xC1lvares Florence|\xC1lvares Machado|\xC1lvaro de Carvalho|\xC1urea|\xC2ngulo|\xC9rico Cardoso|\xD3bidos|\xD3leo",
    pais: "Afeganist\xE3o|Alb\xE2nia|Alemanha|Andorra|Angola|Anguila|Ant\xE1rtida|Ant\xEDgua e Barbuda|Argentina|Arg\xE9lia|Arm\xE9nia|Aruba|Ar\xE1bia Saudita|Austr\xE1lia|Azerbaij\xE3o|Bahamas|Bahrein|Bangladesh|Barbados|Belize|Benim|Bermudas|Bielorr\xFAssia|Birm\xE2nia|Bol\xEDvia|Botsuana|Brasil|Brunei|Bulg\xE1ria|Burkina Faso|Burundi|But\xE3o|B\xE9lgica|B\xF3snia-Herzegovina|Cabo Verde|Camar\xF5es|Camboja|Canad\xE1|Cazaquist\xE3o|Chade|Chile|China|Chipre|Ch\xE9quia|Col\xF4mbia|Comores|Coreia do Norte|Coreia do Sul|Costa Rica|Costa do Marfim|Cro\xE1cia|Cuba|Cura\xE7ao|Dinamarca|Djibouti|Dominica|EUA|Egito|El Salvador|Emirados \xC1rabes Unidos|Equador|Eritreia|Esc\xF3cia|Eslov\xE1quia|Eslov\xE9nia|Espanha|Essuat\xEDni|Estados Unidos|Estados Unidos da Am\xE9rica|Est\xF3nia|Eti\xF3pia|Fiji|Filipinas|Finl\xE2ndia|Fran\xE7a|Gab\xE3o|Gana|Ge\xF3rgia|Ge\xF3rgia do Sul e Ilhas Sandwich do Sul|Gibraltar|Granada|Gronel\xE2ndia|Gr\xE9cia|Guadalupe|Guam|Guatemala|Guernsey|Guiana|Guiana Francesa|Guin\xE9|Guin\xE9 Equatorial|Guin\xE9-Bissau|G\xE2mbia|Haiti|Holanda|Honduras|Hong Kong|Hungria|Ilha Bouvet|Ilha Heard e Ilhas McDonald|Ilha Norfolk|Ilha de Man|Ilha de Natal|Ilhas Caim\xE3o|Ilhas Cocos (Keeling)|Ilhas Cook|Ilhas Distantes dos EUA|Ilhas Faro\xE9|Ilhas Malvinas|Ilhas Marianas do Norte|Ilhas Marshall|Ilhas Pitcairn|Ilhas Salom\xE3o|Ilhas Turcas e Caicos|Ilhas Virgens Americanas|Ilhas Virgens Brit\xE2nicas|Ilhas \xC5land|Indon\xE9sia|Inglaterra|Iraque|Irlanda|Irlanda do Norte|Ir\xE3o|Isl\xE2ndia|Israel|It\xE1lia|I\xE9men|Jamaica|Jap\xE3o|Jersey|Jord\xE2nia|Kosovo|Koweit|Laos|Lesoto|Let\xF3nia|Lib\xE9ria|Liechtenstein|Litu\xE2nia|Luxemburgo|L\xEDbano|L\xEDbia|Macau|Maced\xF3nia do Norte|Maced\xF4nia|Madag\xE1scar|Maldivas|Mali|Malta|Mal\xE1sia|Mal\xE1ui|Marrocos|Martinica|Maurit\xE2nia|Maur\xEDcia|Mayotte|Mianmar|Mianmar (Birm\xE2nia)|Micron\xE9sia|Mold\xE1via|Mong\xF3lia|Monserrate|Montenegro|Mo\xE7ambique|M\xE9xico|M\xF3naco|Nam\xEDbia|Nauru|Nepal|Nicar\xE1gua|Nig\xE9ria|Niue|Noruega|Nova Caled\xF3nia|Nova Zel\xE2ndia|N\xEDger|Om\xE3|Palau|Palestina|Panam\xE1|Papua-Nova Guin\xE9|Paquist\xE3o|Paraguai|Pa\xEDs de Gales|Pa\xEDses Baixos|Pa\xEDses Baixos Caribenhos|Peru|Polin\xE9sia Francesa|Pol\xF3nia|Porto Rico|Portugal|Qatar|Quirguist\xE3o|Quiribati|Qu\xE9nia|Reino Unido|Rep\xFAblica Centro-Africana|Rep\xFAblica Democr\xE1tica do Congo|Rep\xFAblica Dominicana|Rep\xFAblica Popular do Congo|Rep\xFAblica Tcheca|Reuni\xE3o|Rom\xE9nia|Ruanda|R\xFAssia|Saara Ocidental|Saint Pierre e Miquelon|Samoa|Samoa Americana|San Marino|Santa Helena|Santa L\xFAcia|Santa S\xE9|Senegal|Serra Leoa|Seychelles|Singapura|Som\xE1lia|Sri Lanka|Suazil\xE2ndia|Sud\xE3o|Sud\xE3o do Sul|Suriname|Su\xE9cia|Su\xED\xE7a|Svalbard e Jan Mayen|S\xE3o Bartolomeu|S\xE3o Crist\xF3v\xE3o e Neves|S\xE3o Martinho|S\xE3o Tom\xE9 e Pr\xEDncipe|S\xE3o Vicente e Granadinas|S\xE9rvia|S\xEDria|Tail\xE2ndia|Taiwan|Tajiquist\xE3o|Tanz\xE2nia|Tch\xE9quia|Terras Austrais e Ant\xE1rticas Francesas|Territ\xF3rio Brit\xE2nico do Oceano \xCDndico|Territ\xF3rios palestinos|Timor-Leste|Togo|Tokelau|Tonga|Trindade e Tobago|Tun\xEDsia|Turquemenist\xE3o|Turquia|Tuvalu|Ucr\xE2nia|Uganda|Uruguai|Uzbequist\xE3o|Vanuatu|Vaticano|Venezuela|Vietname|Wallis e Futuna|Zimb\xE1bue|Z\xE2mbia|\xC1frica do Sul|\xC1ustria|\xCDndia"
  };

  // src/dicionario.js
  var L = (s) => s.split("|").map((x) => x.trim()).filter(Boolean);
  var BASE = {
    nome: L(`Ana|Adriana|Alice|Amanda|Aline|Alessandra|Andreia|Antonia|Ant\xF4nio|Arthur|Augusto|Alexandre|Andr\xE9|Anderson|Alan|Alberto|Abel|Abigail|Agatha|\xC1gata|Bruna|Beatriz|Bianca|Barbara|B\xE1rbara|Benedito|Bernardo|Bruno|Benjamin|Breno|Brenda|Bento|Carla|Camila|Carolina|Cl\xE1udia|Claudia|Cristina|Cec\xEDlia|Clara|Carlos|Caio|C\xE9sar|Cesar|Cl\xE1udio|Cristiano|Cau\xE3|Daniela|D\xE9bora|Diana|Denise|Davi|Daniel|Diego|Douglas|Danilo|Diogo|Edson|Eduardo|Elias|Emanuel|Enzo|Erick|Elaine|Eliane|Elisa|Emily|Eva|Ester|Fernanda|Fl\xE1via|Fabiana|Francisca|F\xE1tima|Fernando|Felipe|F\xE1bio|Francisco|Fabr\xEDcio|Gabriela|Giovana|Gisele|Gl\xF3ria|Gabriel|Guilherme|Gustavo|Gilberto|Geraldo|Heitor|Helena|Helo\xEDsa|Henrique|Hugo|H\xE9lio|Igor|Isabela|Isabel|Iara|Ingrid|Isaac|Ivan|\xCDtalo|Joana|J\xFAlia|Julia|Juliana|J\xE9ssica|Josefa|Jo\xE3o|Jos\xE9|Jorge|J\xFAlio|Juliano|Jonas|Joaquim|K\xE1tia|Karina|Kelly|Kau\xE3|Kevin|Kaique|Larissa|Laura|Let\xEDcia|Luana|L\xFAcia|Luiza|L\xEDvia|Lorena|Lucas|Luiz|Lu\xEDs|Leonardo|Lauro|Leandro|Lorenzo|Maria|Mariana|Marcela|M\xE1rcia|M\xF4nica|Manuela|Melissa|Marcos|Mateus|Matheus|Miguel|Marcelo|M\xE1rio|Murilo|Nat\xE1lia|Natalia|Nicole|Nathalia|N\xE1dia|Nelson|Nicolas|Natan|Noah|Ot\xE1vio|Oscar|Olga|Ol\xEDvia|Patr\xEDcia|Paula|Priscila|Pietra|Paulo|Pedro|Pablo|Patrick|Quit\xE9ria|Quintino|Raquel|Renata|Rita|Rosa|Rafaela|Rebeca|Rafael|Ricardo|Rodrigo|Roberto|Renato|Rog\xE9rio|Samuel|S\xE9rgio|Silvio|Sandra|Sabrina|Simone|Sofia|Sophia|Sara|Tatiana|T\xE2nia|Teresa|Tha\xEDs|Tiago|Thiago|Tom\xE1s|T\xFAlio|Ubiratan|\xDArsula|Ulisses|Val\xE9ria|Vanessa|Vit\xF3ria|Vera|Vin\xEDcius|Vitor|Victor|Valter|Wagner|Wesley|Wilson|William|Xavier|Xuxa|Yasmin|Yuri|Zeca|Z\xE9lia|Zuleica`),
    animal: L(`abelha|\xE1guia|aguia|alce|anta|ant\xEDlope|aranha|arara|ariranha|avestruz|baleia|barata|beija-flor|besouro|bezerro|bode|boi|borboleta|b\xFAfalo|burro|cabra|cachorro|c\xE1gado|calango|camale\xE3o|camelo|camundongo|canguru|capivara|caracol|caranguejo|carneiro|castor|cavalo|cavalo-marinho|cegonha|centopeia|chimpanz\xE9|chinchila|cigarra|cisne|coala|cobra|codorna|coelho|coruja|corvo|crocodilo|cupim|cutia|d\xE1lmata|dinossauro|doninha|dromed\xE1rio|elefante|ema|enguia|escorpi\xE3o|esquilo|estrela-do-mar|fais\xE3o|falc\xE3o|foca|formiga|fur\xE3o|gafanhoto|gaivota|galinha|galo|gamb\xE1|ganso|gar\xE7a|gato|gavi\xE3o|gazela|girafa|golfinho|gorila|grilo|guaxinim|guepardo|gnu|hiena|hipop\xF3tamo|iguana|impala|jabuti|jacar\xE9|jaguatirica|javali|jiboia|joaninha|jumento|kiwi|lagarta|lagartixa|lagarto|lagosta|lebre|le\xE3o|leopardo|lesma|lib\xE9lula|lhama|lince|lobo|lontra|louva-a-deus|lula|macaco|marimbondo|mariposa|marmota|morcego|mosca|mosquito|mula|minhoca|mico|on\xE7a|orangotango|orca|ornitorrinco|ostra|ovelha|paca|panda|pantera|papagaio|pardal|pato|pav\xE3o|peixe|pelicano|perereca|periquito|peru|pica-pau|pinguim|piolho|piranha|polvo|pombo|porco|porco-espinho|pre\xE1|pregui\xE7a|pulga|puma|quati|quero-quero|r\xE3|raposa|rato|rena|rinoceronte|robalo|rouxinol|sabi\xE1|salamandra|salm\xE3o|sapo|sardinha|siri|suricato|sucuri|tamandu\xE1|tartaruga|tatu|texugo|tigre|til\xE1pia|toupeira|touro|tubar\xE3o|tucano|tuiui\xFA|urso|urubu|vaca|vaga-lume|veado|v\xEDbora|vespa|zebra|zang\xE3o`),
    cidade: L(`Aracaju|Bel\xE9m|Belo Horizonte|Boa Vista|Bras\xEDlia|Campo Grande|Cuiab\xE1|Curitiba|Florian\xF3polis|Fortaleza|Goi\xE2nia|Jo\xE3o Pessoa|Macap\xE1|Macei\xF3|Manaus|Natal|Palmas|Porto Alegre|Porto Velho|Recife|Rio Branco|Rio de Janeiro|Salvador|S\xE3o Lu\xEDs|S\xE3o Paulo|Teresina|Vit\xF3ria|An\xE1polis|Aparecida|Americana|Araraquara|Arapiraca|Barueri|Bauru|Blumenau|Betim|Campinas|Campina Grande|Caruaru|Cascavel|Caxias do Sul|Contagem|Cabo Frio|Cama\xE7ari|Diadema|Divin\xF3polis|Duque de Caxias|Dourados|Embu|Feira de Santana|Foz do Igua\xE7u|Franca|Guarulhos|Guaruj\xE1|Gramado|Governador Valadares|Hortol\xE2ndia|Ilh\xE9us|Ipatinga|Itabuna|Itaja\xED|Itu|Indaiatuba|Jundia\xED|Joinville|Juiz de Fora|Juazeiro|Juazeiro do Norte|Jaboat\xE3o|Jacare\xED|Londrina|Limeira|Lages|Mossor\xF3|Maring\xE1|Montes Claros|Mogi das Cruzes|Mar\xEDlia|Niter\xF3i|Nova Igua\xE7u|Navegantes|Osasco|Olinda|Ouro Preto|Petr\xF3polis|Piracicaba|Ponta Grossa|Pelotas|Petrolina|Paulista|Praia Grande|Parauapebas|Queimados|Quixad\xE1|Ribeir\xE3o Preto|Rio Verde|Rondon\xF3polis|Resende|Santos|Sorocaba|S\xE3o Jos\xE9 dos Campos|Santo Andr\xE9|S\xE3o Bernardo do Campo|Serra|Santar\xE9m|Sobral|Sete Lagoas|Taubat\xE9|Toledo|Te\xF3filo Otoni|Uberl\xE2ndia|Uberaba|Ubatuba|Uruguaiana|Valinhos|Vila Velha|Volta Redonda|Vit\xF3ria da Conquista|Varginha|Xique-Xique|Xapuri|Xanxer\xEA|Z\xE9 Doca|Amsterd\xE3|Atenas|Barcelona|Berlim|Buenos Aires|Bogot\xE1|Cairo|Chicago|Dubai|Dublin|Floren\xE7a|Genebra|Havana|Hong Kong|Istambul|Jerusal\xE9m|Kyoto|Lisboa|Londres|Los Angeles|Lima|Madri|Miami|Mil\xE3o|Moscou|Nova York|Nova Iorque|N\xE1poles|Orlando|Oslo|Paris|Porto|Pequim|Quito|Roma|Santiago|Seul|T\xF3quio|Toronto|Turim|Veneza|Viena|Vars\xF3via|Washington|Xangai|Zurique`),
    pais: L(`Afeganist\xE3o|\xC1frica do Sul|Alb\xE2nia|Alemanha|Andorra|Angola|Ar\xE1bia Saudita|Arg\xE9lia|Argentina|Arm\xEAnia|Austr\xE1lia|\xC1ustria|Azerbaij\xE3o|Bahamas|Bangladesh|Barbados|B\xE9lgica|Belize|Benin|Bielorr\xFAssia|Bol\xEDvia|B\xF3snia|Botsuana|Brasil|Bulg\xE1ria|Burkina Faso|Burundi|But\xE3o|Cabo Verde|Camar\xF5es|Camboja|Canad\xE1|Catar|Cazaquist\xE3o|Chade|Chile|China|Chipre|Col\xF4mbia|Comores|Congo|Coreia do Sul|Coreia do Norte|Costa do Marfim|Costa Rica|Cro\xE1cia|Cuba|Dinamarca|Djibuti|Dominica|Egito|El Salvador|Emirados \xC1rabes|Equador|Eritreia|Esc\xF3cia|Eslov\xE1quia|Eslov\xEAnia|Espanha|Estados Unidos|Est\xF4nia|Eti\xF3pia|Fiji|Filipinas|Finl\xE2ndia|Fran\xE7a|Gab\xE3o|G\xE2mbia|Gana|Ge\xF3rgia|Granada|Gr\xE9cia|Guatemala|Guiana|Guin\xE9|Guin\xE9-Bissau|Haiti|Holanda|Honduras|Hungria|I\xEAmen|\xCDndia|Indon\xE9sia|Inglaterra|Ir\xE3|Iraque|Irlanda|Isl\xE2ndia|Israel|It\xE1lia|Jamaica|Jap\xE3o|Jord\xE2nia|Kosovo|Kuwait|Laos|Lesoto|Let\xF4nia|L\xEDbano|Lib\xE9ria|L\xEDbia|Liechtenstein|Litu\xE2nia|Luxemburgo|Maced\xF4nia|Madagascar|Mal\xE1sia|Malawi|Maldivas|Mali|Malta|Marrocos|Maur\xEDcio|Maurit\xE2nia|M\xE9xico|Mianmar|Mo\xE7ambique|Mold\xE1via|M\xF4naco|Mong\xF3lia|Montenegro|Nam\xEDbia|Nauru|Nepal|Nicar\xE1gua|N\xEDger|Nig\xE9ria|Noruega|Nova Zel\xE2ndia|Om\xE3|Pa\xEDses Baixos|Palau|Palestina|Panam\xE1|Paquist\xE3o|Paraguai|Peru|Pol\xF4nia|Portugal|Qu\xEAnia|Quirguist\xE3o|Reino Unido|Rep\xFAblica Dominicana|Rep\xFAblica Tcheca|Rom\xEAnia|Ruanda|R\xFAssia|Samoa|San Marino|Santa L\xFAcia|S\xE3o Tom\xE9 e Pr\xEDncipe|Senegal|Serra Leoa|S\xE9rvia|Singapura|S\xEDria|Som\xE1lia|Sri Lanka|Suazil\xE2ndia|Sud\xE3o|Su\xE9cia|Su\xED\xE7a|Suriname|Tail\xE2ndia|Taiwan|Tanz\xE2nia|Tajiquist\xE3o|Timor-Leste|Togo|Tonga|Trinidad e Tobago|Tun\xEDsia|Turcomenist\xE3o|Turquia|Tuvalu|Ucr\xE2nia|Uganda|Uruguai|Uzbequist\xE3o|Vanuatu|Vaticano|Venezuela|Vietn\xE3|Z\xE2mbia|Zimb\xE1bue`),
    comida: L(`acaraj\xE9|a\xE7a\xED|alm\xF4ndega|arroz|arroz doce|bacalhau|bai\xE3o de dois|bife|biscoito|bolo|bolinho|brigadeiro|brownie|burrito|cachorro-quente|caldo|canjica|carne|churrasco|coxinha|cuscuz|cocada|croissant|chocolate|dobradinha|donut|doce de leite|empada|empad\xE3o|esfiha|espaguete|estrogonofe|escondidinho|farofa|feij\xE3o|feijoada|frango|fil\xE9|fondue|fricass\xEA|galinhada|gelatina|guacamole|goiabada|hamb\xFArguer|homus|iogurte|inhame|jab\xE1|jil\xF3|kibe|quibe|ketchup|lasanha|lingui\xE7a|lombo|macarr\xE3o|maionese|mandioca|manjar|moqueca|mousse|miojo|nhoque|nachos|omelete|ovo|ovo frito|panqueca|pamonha|p\xE3o|p\xE3o de queijo|pastel|pav\xEA|picanha|pipoca|pizza|polenta|pudim|pur\xEA|pa\xE7oca|queijo|quindim|quiche|risoto|rabada|rocambole|rapadura|salada|salame|salsicha|sandu\xEDche|sopa|sorvete|sushi|sarapatel|strogonoff|tapioca|torta|torrada|taco|tutu|tropeiro|uramaki|vatap\xE1|vaca atolada|waffle|xinxim|xis|yakisoba|zabaione`),
    fruta: L(`abacate|abacaxi|a\xE7a\xED|acerola|ameixa|amora|ara\xE7\xE1|banana|bacuri|bergamota|cacau|caju|caj\xE1|caqui|carambola|cereja|coco|cupua\xE7u|damasco|figo|framboesa|fruta-do-conde|goiaba|graviola|groselha|guaran\xE1|ing\xE1|jabuticaba|jaca|jambo|jenipapo|kiwi|kinkan|laranja|lichia|lima|lim\xE3o|ma\xE7\xE3|mam\xE3o|manga|mangaba|maracuj\xE1|melancia|mel\xE3o|mexerica|mirtilo|morango|nectarina|n\xEAspera|noni|pequi|pera|p\xEAra|p\xEAssego|pitaya|pitanga|pinha|pomelo|rom\xE3|seriguela|siriguela|sapoti|tamarindo|tangerina|t\xE2mara|toranja|umbu|uva|uvaia|um\xEA|xix\xE1|zimbro`),
    objeto: L(`abajur|agulha|almofada|anel|apito|aspirador|arm\xE1rio|bacia|balde|banco|bandeja|bateria|bicicleta|bola|bolsa|borracha|bota|brinco|caderno|cadeira|caixa|calculadora|cama|caneca|caneta|carteira|celular|chave|chaveiro|chinelo|colher|computador|copo|cortina|dado|dedal|desodorante|disco|domin\xF3|escada|escova|espelho|esponja|estojo|faca|garfo|garrafa|geladeira|guarda-chuva|guitarra|grampeador|hidrante|h\xE9lice|\xEDm\xE3|isqueiro|impressora|jarra|janela|joia|jornal|l\xE2mpada|lanterna|l\xE1pis|livro|lixeira|luva|martelo|mesa|mochila|moeda|mouse|notebook|navalha|\xF3culos|\xF4nibus|panela|pente|pincel|prato|pregador|quadro|quebra-cabe\xE7a|r\xE9gua|rel\xF3gio|r\xE1dio|rodo|sabonete|sacola|sapato|serrote|sof\xE1|tesoura|tapete|teclado|telefone|televis\xE3o|tijolo|toalha|travesseiro|urna|ursinho|unha posti\xE7a|vaso|vassoura|vela|ventilador|viol\xE3o|x\xEDcara|xilofone|xampu|z\xEDper|zabumba`),
    profissao: L(`a\xE7ougueiro|administrador|advogado|agricultor|alfaiate|arquiteto|astronauta|ator|atriz|atendente|bab\xE1|bailarina|banc\xE1rio|barbeiro|bibliotec\xE1rio|bi\xF3logo|bombeiro|borracheiro|cabeleireiro|caixa|camareira|caminhoneiro|cantor|carpinteiro|carteiro|chef|cientista|confeiteiro|contador|costureira|cozinheiro|dan\xE7arino|dentista|desenhista|designer|detetive|diarista|eletricista|empres\xE1rio|encanador|enfermeiro|engenheiro|escritor|estilista|farmac\xEAutico|faxineiro|feirante|fisioterapeuta|florista|fot\xF3grafo|frentista|gar\xE7om|gari|ge\xF3grafo|gerente|guarda|guia|historiador|instrutor|influenciador|jardineiro|jornalista|juiz|jogador|lavrador|locutor|lixeiro|marceneiro|m\xE9dico|mec\xE2nico|motorista|manicure|marinheiro|motoboy|m\xFAsico|nutricionista|nadador|oftalmologista|operador|ourives|padeiro|pedreiro|pescador|pintor|piloto|policial|porteiro|professor|programador|psic\xF3logo|publicit\xE1rio|qu\xEDmico|quiropraxista|recepcionista|rep\xF3rter|relojoeiro|sapateiro|secret\xE1rio|seguran\xE7a|soldado|sorveteiro|taxista|t\xE9cnico|tradutor|torneiro|uber|urologista|vendedor|veterin\xE1rio|vigilante|vaqueiro|vidraceiro|xerife|youtuber|zelador|zootecnista|zagueiro`),
    filme: L(`Avatar|Aladdin|Alien|Avengers|Vingadores|A Casa de Papel|Anne with an E|Barbie|Batman|Breaking Bad|Bridgerton|Bob Esponja|Black Mirror|Carros|Coringa|Coco|Cidade de Deus|Chaves|Chapolin|Cobra Kai|Dark|Divertida Mente|Dexter|Duna|Elite|Encanto|Enrolados|Friends|Frozen|Forrest Gump|Fuga das Galinhas|Game of Thrones|Grey's Anatomy|Gravidade|Gladiador|Harry Potter|House|Homem-Aranha|Homem de Ferro|Hulk|Interestelar|It|Irm\xE3o do Jorel|Jumanji|Jurassic Park|John Wick|Kung Fu Panda|Karate Kid|Lucifer|La Casa de Papel|Lilo e Stitch|Matrix|Moana|Minions|Mulan|Malha\xE7\xE3o|Narcos|Naruto|Nemo|O Rei Le\xE3o|Oppenheimer|Os Simpsons|O Auto da Compadecida|Pantera Negra|Piratas do Caribe|Peaky Blinders|Pok\xE9mon|Procurando Nemo|Quarteto Fant\xE1stico|Rocky|Ratatouille|Round 6|Rambo|Shrek|Stranger Things|Star Wars|Superman|Sherlock|Titanic|Toy Story|Tropa de Elite|The Walking Dead|The Office|Thor|Up|Uncharted|Vikings|Velozes e Furiosos|Wandinha|Wednesday|WALL-E|X-Men|Xuxa|Yellowstone|Zootopia|Zorro`),
    celebridade: L(`Anitta|Ang\xE9lica|Ana Maria Braga|Ana Castela|Adele|Ariana Grande|Beyonc\xE9|Bruna Marquezine|Bad Bunny|Belo|Bruno Mars|Caetano Veloso|Carlinhos Maia|Cristiano Ronaldo|Casimiro|Daniel|Drake|Dua Lipa|Eminem|Eliana|Elon Musk|Faust\xE3o|Felipe Neto|F\xE1tima Bernardes|Gusttavo Lima|Gisele B\xFCndchen|Gil do Vigor|Gilberto Gil|Hebe|Henrique e Juliano|Ivete Sangalo|IZA|Jojo Todynho|Juliette|Justin Bieber|Jorge Ben|Kim Kardashian|Katy Perry|Ludmilla|Luan Santana|Luciano Huck|Lady Gaga|Lionel Messi|Mar\xEDlia Mendon\xE7a|Maisa|Michael Jackson|Madonna|Mano Brown|Neymar|Nando Reis|Neto|Ozuna|Pel\xE9|Pabllo Vittar|Paulo Gustavo|Preta Gil|Pocah|Rihanna|Roberto Carlos|Rodrigo Faro|Ratinho|Ronaldinho|Ronaldo|Sabrina Sato|Silvio Santos|Shakira|Simone|Simaria|Taylor Swift|Tat\xE1 Werneck|Tiririca|Thiaguinho|Usher|Virginia|Vini Jr|Whindersson Nunes|Wesley Safad\xE3o|Will Smith|Xuxa|Xam\xE3|Yudi|Zeca Pagodinho|Zez\xE9 di Camargo`)
  };
  function normalizar(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").replace(/[-']/g, " ").replace(/\s+/g, " ").trim();
  }
  var armazenamento = { ler: (_k, p) => p, gravar: () => {
  } };
  var conjuntos = {};
  var porLetra = {};
  function montar() {
    const extra = armazenamento.ler("dicionario-extra", {}) || {};
    conjuntos = {};
    const ids = /* @__PURE__ */ new Set([...Object.keys(BASE), ...Object.keys(extra)]);
    for (const id of ids) {
      conjuntos[id] = new Set([...BASE[id] || [], ...extra[id] || []].map(normalizar));
    }
    for (const n of NOMES_IBGE.split("|")) conjuntos.nome.add(n);
    for (const [id, txt] of Object.entries(LISTAS)) {
      conjuntos[id] = conjuntos[id] || /* @__PURE__ */ new Set();
      for (const p of txt.split("|")) conjuntos[id].add(normalizar(p));
    }
    porLetra = {};
    for (const [id, set] of Object.entries(conjuntos)) {
      const m = {};
      for (const w of set) (m[w[0]] = m[w[0]] || []).push(w);
      porLetra[id] = m;
    }
  }
  montar();
  function usarArmazenamento(arm) {
    armazenamento = arm;
    montar();
  }
  function distancia(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let menor = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < menor) menor = cur[j];
      }
      if (menor > max) return max + 1;
      ant = cur;
    }
    return ant[b.length];
  }
  function variacoes(n) {
    const v = /* @__PURE__ */ new Set([n]);
    const troca = (fim, por) => {
      if (n.endsWith(fim) && n.length > fim.length + 2) v.add(n.slice(0, -fim.length) + por);
    };
    troca("s", "");
    troca("es", "");
    troca("oes", "ao");
    troca("aes", "ao");
    troca("ais", "al");
    troca("eis", "el");
    troca("is", "il");
    troca("ns", "m");
    troca("zinho", "");
    troca("zinha", "");
    troca("inho", "o");
    troca("inha", "a");
    troca("inhos", "o");
    troca("inhas", "a");
    troca("zinho", "o");
    troca("zinha", "a");
    troca("ao", "o");
    troca("ona", "a");
    return [...v];
  }
  function estaNoDicionario(catId, palavra) {
    var _a;
    const set = conjuntos[catId];
    if (!set) return false;
    const n = normalizar(palavra);
    if (!n) return false;
    for (const x of variacoes(n)) if (set.has(x)) return true;
    if (catId === "nome" && n.includes(" ")) {
      const partes = n.split(" ").filter((p) => !["de", "da", "do", "dos", "das", "e"].includes(p));
      return partes.length > 0 && partes.every((p) => set.has(p));
    }
    const semEsp = n.replace(/ /g, "");
    if (semEsp.length >= 5) {
      const max = semEsp.length >= 9 ? 2 : 1;
      for (const w of ((_a = porLetra[catId]) == null ? void 0 : _a[n[0]]) || []) {
        if (distancia(semEsp, w.replace(/ /g, ""), max) <= max) return true;
      }
    }
    return false;
  }
  function letrasComRespostas(catId, minimo = 5) {
    const m = porLetra[catId];
    if (!m) return null;
    return Object.keys(m).filter((l) => /[a-z]/.test(l) && m[l].length >= minimo).map((l) => l.toUpperCase());
  }
  function pareceePalavra(palavra) {
    const n = normalizar(palavra).replace(/\s+/g, " ");
    const letras = n.replace(/[^a-z]/g, "");
    if (letras.length < 2) return false;
    if (!/[aeiouy]/.test(letras)) return false;
    if (/[^aeiouy\s]{4,}/.test(n.replace(/[^a-z\s]/g, ""))) return false;
    if (/([a-z]{2})\1\1/.test(letras)) return false;
    const vogais = (letras.match(/[aeiouy]/g) || []).length;
    return vogais / letras.length >= 0.2;
  }
  function temDicionario(catId) {
    return !!conjuntos[catId] && conjuntos[catId].size > 0;
  }
  function adicionarAoDicionario(catId, palavra) {
    const extra = armazenamento.ler("dicionario-extra", {}) || {};
    extra[catId] = extra[catId] || [];
    if (!extra[catId].some((p) => normalizar(p) === normalizar(palavra))) extra[catId].push(palavra);
    armazenamento.gravar("dicionario-extra", extra);
    montar();
  }
  function palavrasDe(catId) {
    return BASE[catId] || (LISTAS[catId] ? LISTAS[catId].split("|") : []);
  }

  // src/perguntas.js
  var sorteio = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  var pegar = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function gerarConta() {
    const modelos = [
      () => {
        const a = sorteio(1, 20), b = sorteio(2, 9), c = sorteio(2, 9);
        return { t: `${a} + ${b} \xD7 ${c}`, r: a + b * c, f: `${a} mais ${b} vezes ${c}` };
      },
      () => {
        const b = sorteio(2, 9), c = sorteio(2, 9), a = sorteio(b * c, b * c + 30);
        return { t: `${a} \u2212 ${b} \xD7 ${c}`, r: a - b * c, f: `${a} menos ${b} vezes ${c}` };
      },
      () => {
        const a = sorteio(2, 9), b = sorteio(2, 9), c = sorteio(1, 20);
        return { t: `${a} \xD7 ${b} + ${c}`, r: a * b + c, f: `${a} vezes ${b} mais ${c}` };
      },
      () => {
        const c = sorteio(2, 9), q = sorteio(2, 10), b = c * q, a = sorteio(1, 20);
        return { t: `${a} + ${b} \xF7 ${c}`, r: a + q, f: `${a} mais ${b} dividido por ${c}` };
      },
      () => {
        const c = sorteio(2, 9), q = sorteio(2, 10), b = c * q, a = sorteio(q, q + 20);
        return { t: `${a} \u2212 ${b} \xF7 ${c}`, r: a - q, f: `${a} menos ${b} dividido por ${c}` };
      },
      () => {
        const a = sorteio(2, 6), b = sorteio(2, 6), c = sorteio(2, 6), d = sorteio(2, 6);
        return { t: `${a} \xD7 ${b} + ${c} \xD7 ${d}`, r: a * b + c * d, f: `${a} vezes ${b} mais ${c} vezes ${d}` };
      },
      () => {
        const a = sorteio(1, 15), b = sorteio(2, 8), c = sorteio(2, 8), d = sorteio(1, 10);
        return { t: `${a} + ${b} \xD7 ${c} \u2212 ${d}`, r: a + b * c - d, f: `${a} mais ${b} vezes ${c} menos ${d}` };
      },
      () => {
        const a = sorteio(10, 40), b = sorteio(2, 8), c = sorteio(2, 5);
        return { t: `${a} \u2212 ${b} + ${c} \xD7 2`, r: a - b + c * 2, f: `${a} menos ${b} mais ${c} vezes 2` };
      }
    ];
    let x;
    do {
      x = pegar(modelos)();
    } while (x.r < 0);
    return { tipo: "conta", texto: `${x.t} = ?`, resposta: String(x.r), falar: `Quanto \xE9 ${x.f}?`, revelar: `${x.t} = ${x.r}` };
  }
  function gerarDitado(letra) {
    const comLetra = letra ? DITADOS.filter((d) => normalizar(d[0])[0] === normalizar(letra)) : [];
    const [inicio, fim] = pegar(comLetra.length ? comLetra : DITADOS);
    return { tipo: "ditado", texto: `${inicio} ______`, resposta: fim, falar: `Complete o ditado: ${inicio}...`, revelar: `${inicio} ${fim.toUpperCase()}` };
  }
  function novaPergunta(tipo, letra) {
    return tipo === "conta" ? gerarConta() : gerarDitado(letra);
  }
  function letraDaPergunta(p) {
    if (p.tipo === "conta") return "=";
    return normalizar(p.resposta || p.texto)[0].toUpperCase();
  }
  function confereResposta(p, mensagem) {
    const msg = normalizar(mensagem);
    if (!msg) return { tentativa: false };
    if (p.tipo === "conta") {
      const m = String(mensagem).match(/-?\d+/);
      if (!m) return { tentativa: false };
      if (msg.replace(/[\d\s=e-]/g, "").length > 6) return { tentativa: false };
      return { tentativa: true, certo: m[0] === p.resposta, palavra: m[0] };
    }
    const resp = normalizar(p.resposta);
    const palavras = msg.split(" ");
    if (palavras.length > 8) return { tentativa: false };
    const certo = msg === resp || msg.endsWith(" " + resp) || ` ${msg} `.includes(` ${resp} `) || resp.length >= 5 && distancia1(msg.split(" ").pop(), resp);
    return { tentativa: true, certo, palavra: String(mensagem).trim().slice(0, 40) };
  }
  function distancia1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, erros = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
        continue;
      }
      if (++erros > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
    return erros + (a.length - i) + (b.length - j) <= 1;
  }

  // src/parser.js
  function limpar(txt) {
    return String(txt || "").replace(/[^\p{L}\p{N}\s,;|/:=.\-'()]/gu, " ").replace(/\s+/g, " ").trim();
  }
  function limparPalavra(p) {
    return String(p || "").replace(/^[\s\-.:=)(]+|[\s\-.:=)(,;]+$/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
  }
  function categoriaPorNome(texto, categorias) {
    const n = normalizar(texto);
    let melhor = null;
    for (const c of categorias) {
      const nomes = [c.nome, ...c.apelidos || []].map(normalizar).filter(Boolean);
      for (const a of nomes) {
        if (n === a || n.startsWith(a + " ")) {
          if (!melhor || a.length > melhor.alias.length) melhor = { cat: c, alias: a };
        }
      }
    }
    return melhor;
  }
  function tirarPrefixo(textoOriginal, alias) {
    const qtd = alias.split(" ").length;
    const partes = textoOriginal.trim().split(/\s+/);
    return partes.slice(qtd).join(" ");
  }
  function interpretarMensagem(mensagem, categorias, letra) {
    const txt = limpar(mensagem);
    if (!txt) return [];
    const n = categorias.length;
    const L2 = normalizar(letra);
    const saida = [];
    const usadas = /* @__PURE__ */ new Set();
    const add = (cat, palavra) => {
      const p = limparPalavra(palavra);
      if (!cat || !p || usadas.has(cat.id)) return;
      usadas.add(cat.id);
      saida.push({ catId: cat.id, palavra: p });
    };
    if (/[:=]/.test(txt) && !/^\d/.test(txt)) {
      const pedacos = txt.split(/[,;|/]/);
      let achou = false;
      for (const ped of pedacos) {
        const m = ped.match(/^\s*([^:=]+?)\s*[:=]\s*(.+)$/);
        if (m) {
          const c2 = categoriaPorNome(m[1], categorias);
          if (c2 && normalizar(m[1]) === c2.alias && !/[:=]/.test(m[2])) {
            add(c2.cat, m[2]);
            achou = true;
          }
        }
      }
      if (!achou) {
        const re = /([\p{L}]+)\s*[:=]\s*([^:=]+?)(?=\s+[\p{L}]+\s*[:=]|$)/gu;
        let m;
        while (m = re.exec(txt)) {
          const c2 = categoriaPorNome(m[1], categorias);
          if (c2 && normalizar(m[1]) === c2.alias) {
            add(c2.cat, m[2]);
            achou = true;
          }
        }
      }
      if (achou) return saida;
    }
    const tokens = txt.replace(/[,;|/]/g, " ").split(/\s+/);
    const temNumero = tokens.some((t) => /^\d{1,2}[\-.:)=]?/.test(t) && Number(t.match(/^\d{1,2}/)[0]) >= 1 && Number(t.match(/^\d{1,2}/)[0]) <= n);
    if (temNumero && /^\s*\d/.test(txt)) {
      let atual = null;
      let buf = [];
      const fechar = () => {
        if (atual) add(categorias[atual - 1], buf.join(" "));
        buf = [];
      };
      for (const t of tokens) {
        const m = t.match(/^(\d{1,2})[\-.:)=]?(.*)$/);
        if (m && Number(m[1]) >= 1 && Number(m[1]) <= n) {
          fechar();
          atual = Number(m[1]);
          if (m[2]) buf.push(m[2]);
        } else if (atual) {
          buf.push(t);
        }
      }
      fechar();
      if (saida.length) return saida;
    }
    if (/[,;|/]/.test(txt)) {
      const pedacos = txt.split(/[,;|/]/);
      pedacos.forEach((ped, i) => {
        const p = ped.trim();
        if (!p) return;
        const c2 = categoriaPorNome(p, categorias);
        if (c2 && normalizar(p) !== c2.alias) add(c2.cat, tirarPrefixo(p, c2.alias));
        else if (i < n) add(categorias[i], p);
      });
      if (saida.length) return saida;
    }
    const c = categoriaPorNome(txt, categorias);
    if (c && normalizar(txt) !== c.alias) {
      const resto = tirarPrefixo(txt, c.alias);
      if (normalizar(resto).startsWith(L2)) {
        add(c.cat, resto);
        return saida;
      }
    }
    const palavras = txt.split(/\s+/);
    if (palavras.length >= 2 && palavras.length <= n && palavras.every((p) => normalizar(p).startsWith(L2))) {
      palavras.forEach((p, i) => add(categorias[i], p));
      return saida;
    }
    if (n === 1 && palavras.length <= 3 && normalizar(txt).startsWith(L2)) {
      add(categorias[0], txt);
    }
    return saida;
  }
  var COMANDOS = {
    "!iniciar": "iniciar",
    "!come\xE7ar": "iniciar",
    "!comecar": "iniciar",
    "!parar": "encerrar",
    "!stop": "encerrar",
    "!encerrar": "encerrar",
    "!letra": "sortearLetra",
    "!reiniciar": "reiniciar",
    "!ranking": "ranking",
    "!pausar": "pausar",
    "!continuar": "continuar",
    "!proxima": "proxima",
    "!pr\xF3xima": "proxima"
  };
  function lerComando(mensagem) {
    const t = String(mensagem || "").trim().toLowerCase().split(/\s+/)[0];
    return COMANDOS[t] || null;
  }

  // src/game.js
  var sortear = (arr) => arr[Math.floor(Math.random() * arr.length)];
  var embaralhar = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  var DESAFIOS = [
    { id: "longas", nome: "PALAVRAS GRANDES", descricao: "Respostas com 7 letras ou mais valem o DOBRO" },
    { id: "sem_repetir", nome: "NADA DE COPIAR", descricao: "Respostas repetidas valem ZERO" },
    { id: "triplo", nome: "RODADA DE OURO", descricao: "Todas as respostas valem TRIPLO" },
    { id: "velocidade", nome: "VELOCIDADE", descricao: "Os 3 primeiros de cada categoria ganham +5" },
    { id: "raras", nome: "S\xD3 VOC\xCA SABE", descricao: "Resposta que ningu\xE9m mais deu vale o DOBRO" }
  ];
  var ACOES_PRESENTE = {
    mais_tempo: "Adicionar segundos ao cron\xF4metro",
    trocar_letra: "Trocar a letra da rodada",
    trocar_categoria: "Trocar a categoria da rodada",
    desafio: "Ativar um desafio na rodada",
    pontos_dobro_jogador: "Vantagem: pontos em dobro para quem enviou (na rodada)",
    multiplicador: "Multiplicador de pontos para todos na rodada",
    proxima_relampago: "Pr\xF3xima rodada vira rel\xE2mpago",
    efeito_visual: "S\xF3 efeito visual (festa na tela)"
  };
  var Jogo = class extends Emissor {
    constructor(cfg2, armazenamento3) {
      super();
      this.cfg = cfg2;
      this.arm = armazenamento3 || { ler: (_k, p) => p, gravar: () => {
      } };
      this.jogadores = /* @__PURE__ */ new Map();
      this.fase = "espera";
      this.rodada = 0;
      this.letra = "";
      this.letrasUsadas = [];
      this.categorias = [];
      this.respostas = [];
      this.rejeitadas = [];
      this.feed = [];
      this.fimEm = 0;
      this.restanteMs = 0;
      this.tempoTotal = 0;
      this.proximaEm = 0;
      this.inicioRodada = 0;
      this.desafio = null;
      this.catOuro = null;
      this.multiplicador = 1;
      this.relampagoRodada = false;
      this.pendentes = { multiplicador: 1, desafio: false, relampago: false };
      this.resultado = null;
      this.vencedor = null;
      this.mostrarRankingAte = 0;
      this.ultimosPresentes = [];
      this.recargas = /* @__PURE__ */ new Map();
      this.historico = [];
      this._sujo = true;
      this.carregarPartida();
      this.timer = setInterval(() => this.tick(), 200);
    }
    // ---------- utilidades ----------
    agora() {
      return Date.now();
    }
    mudou() {
      this._sujo = true;
    }
    alerta(tipo, dados = {}) {
      this.emit("evento", { tipo, ...dados });
    }
    modo() {
      return this.cfg.modo;
    }
    presentesLigados() {
      return this.cfg.presentes.ativo || this.cfg.modo === "presente";
    }
    jogador(user) {
      const id = String(user.id || user.nome).toLowerCase();
      let j = this.jogadores.get(id);
      if (!j) {
        j = { id, nome: user.nome || id, foto: user.foto || "", pontos: 0, pontosRodada: 0, vidas: this.cfg.sobrevivencia.vidas, eliminado: false, rodadas: 0, acertos: 0, dobro: false, banido: false, entrouNaRodada: this.rodada };
        this.jogadores.set(id, j);
      } else {
        if (user.nome) j.nome = user.nome;
        if (user.foto) j.foto = user.foto;
      }
      return j;
    }
    addFeed(item) {
      this.feed.unshift({ ...item, t: this.agora() });
      if (this.feed.length > 40) this.feed.length = 40;
    }
    rejeitar(user, texto, motivo) {
      this.rejeitadas.unshift({ nome: user.nome, texto: String(texto).slice(0, 120), motivo, t: this.agora() });
      if (this.rejeitadas.length > 200) this.rejeitadas.length = 200;
      this.mudou();
    }
    // ---------- fluxo da rodada ----------
    sortearLetraNova() {
      let letras = (this.cfg.letras || "ABCDEFGHIJLMNOPRSTUV").toUpperCase().replace(/[^A-Z]/g, "").split("");
      const cat = this.catAtual();
      const boas = cat && !this.ehLivre(cat.id) ? letrasComRespostas(cat.id, 5) : null;
      if (boas) {
        const f = letras.filter((l2) => boas.includes(l2));
        if (f.length) letras = f;
      }
      const evitar = new Set(this.letrasUsadas.slice(-Math.min(6, Math.max(0, letras.length - 1))));
      const opcoes = letras.filter((l2) => !evitar.has(l2) && l2 !== this.letra);
      const l = sortear(opcoes.length ? opcoes : letras);
      this.letrasUsadas.push(l);
      if (this.letrasUsadas.length > 30) this.letrasUsadas.shift();
      return l;
    }
    iniciarRodada() {
      if (this.fase === "jogando" || this.fase === "pausado" || this.fase === "sorteio") return;
      if (this.fase === "fim") this.reiniciar(false);
      const ativas = this.cfg.categorias.filter((c) => c.ativa);
      if (!ativas.length) {
        this.alerta("aviso", { texto: "Nenhuma categoria ativa!" });
        return;
      }
      this.relampagoRodada = this.cfg.modo === "relampago" || this.pendentes.relampago;
      this.pendentes.relampago = false;
      const qtd = 1;
      const semRepetir = ativas.length > 1 ? ativas.filter((c) => c.id !== this.ultimaCat) : ativas;
      this.categorias = embaralhar(semRepetir).slice(0, qtd).map((c) => ({ id: c.id, nome: c.nome, apelidos: c.apelidos || [], eliminada: false, tipo: c.tipo || null }));
      this.ultimaCat = this.categorias[0].id;
      this.tempoTotal = (this.relampagoRodada ? this.cfg.relampago.tempo : this.cfg.tempoRodada) * 1e3;
      this.rodada += 1;
      this.respostas = [];
      this.rejeitadas = [];
      this.resultado = null;
      this.vencedor = null;
      this.multiplicador = this.pendentes.multiplicador || 1;
      this.pendentes.multiplicador = 1;
      this.desafio = null;
      this.catOuro = null;
      const cada = Number(this.cfg.desafioACada || 0);
      const rodadaDesafio = cada > 0 && this.rodada % cada === 0 && this.cfg.modo !== "desafio";
      if (rodadaDesafio) this.ativarDesafio(true);
      else if (this.cfg.modo === "desafio" || this.pendentes.desafio) this.ativarDesafio(false);
      this.pendentes.desafio = false;
      for (const j of this.jogadores.values()) {
        j.pontosRodada = 0;
        j.dobro = false;
      }
      const cat0 = this.categorias[0];
      if (cat0.tipo) {
        cat0.pergunta = novaPergunta(cat0.tipo);
        this.letra = letraDaPergunta(cat0.pergunta);
      } else this.letra = this.sortearLetraNova();
      this.fase = "sorteio";
      this.proximaEm = this.agora() + 3800;
      this.alerta("sorteio", { letra: this.letra });
      this.mudou();
    }
    comecarCronometro() {
      this.fase = "jogando";
      this.inicioRodada = this.agora();
      this.fimEm = this.agora() + this.tempoTotal;
      this.proximaEm = 0;
      const cat = this.catAtual();
      const cfgCat = cat && this.cfg.categorias.find((c) => c.id === cat.id);
      this.alerta("valendo", { letra: this.letra, relampago: this.relampagoRodada, categoria: cat == null ? void 0 : cat.nome, catId: cat == null ? void 0 : cat.id, fala: (cfgCat == null ? void 0 : cfgCat.fala) || "", pergunta: (cat == null ? void 0 : cat.pergunta) ? { falar: cat.pergunta.falar } : null });
      this.mudou();
    }
    pausar() {
      if (this.fase === "jogando") {
        this.restanteMs = Math.max(0, this.fimEm - this.agora());
        this.fase = "pausado";
        this.alerta("pausa", {});
        this.mudou();
      } else if ((this.fase === "resultado" || this.fase === "ranking") && this.proximaEm) {
        this.restanteMs = Math.max(0, this.proximaEm - this.agora());
        this.proximaEm = 0;
        this.faseAntesPausa = this.fase;
        this.mudou();
      }
    }
    continuar() {
      if (this.fase === "pausado") {
        this.fase = "jogando";
        this.fimEm = this.agora() + this.restanteMs;
        this.alerta("continuar", {});
        this.mudou();
      } else if ((this.fase === "resultado" || this.fase === "ranking") && !this.proximaEm) {
        this.proximaEm = this.agora() + Math.max(2e3, this.restanteMs || 3e3);
        this.mudou();
      }
    }
    encerrarRodada() {
      var _a, _b, _c;
      if (this.fase === "sorteio") this.comecarCronometro();
      if (this.fase !== "jogando" && this.fase !== "pausado") return;
      this.fase = "resultado";
      this.fimEm = this.agora();
      this.calcularResultado(true);
      this.aplicarSobrevivencia();
      this.historico.unshift({ rodada: this.rodada, letra: this.letra, jogadores: this.resultado.participantes });
      this.alerta("stop", {});
      const perg = (_a = this.categorias.filter((c) => c.pergunta).pop()) == null ? void 0 : _a.pergunta;
      if (perg) this.alerta("resposta_certa", { qual: perg.tipo, revelar: perg.revelar, resposta: perg.resposta });
      const melhor = (_c = (_b = this.resultado) == null ? void 0 : _b.topRodada) == null ? void 0 : _c.find((t) => t.pts > 0);
      if (melhor) this.alerta("melhor_rodada", { nome: melhor.nome });
      this.proximaEm = this.agora() + this.cfg.tempoResultado * 1e3;
      this.salvarPartida();
      this.mudou();
    }
    proximaFase() {
      if (this.fase === "resultado") {
        if (this.vencedor) {
          this.fase = "fim";
          this.proximaEm = 0;
          this.alerta("campeao", { jogador: this.vencedor });
        } else {
          this.fase = "ranking";
          this.proximaEm = this.agora() + this.cfg.tempoRanking * 1e3;
        }
      } else if (this.fase === "ranking") {
        if (this.cfg.rodadaAutomatica) {
          this.fase = "espera";
          this.iniciarRodada();
        } else {
          this.fase = "espera";
          this.proximaEm = 0;
        }
      }
      this.mudou();
    }
    tick() {
      const t = this.agora();
      if (this.fase === "sorteio" && this.proximaEm && t >= this.proximaEm) this.comecarCronometro();
      else if (this.fase === "jogando") {
        const rest = this.fimEm - t;
        const seg = Math.ceil(rest / 1e3);
        if (seg !== this._ultimoSeg) {
          this._ultimoSeg = seg;
          this.mudou();
        }
        if (rest <= 0) this.encerrarRodada();
      } else if ((this.fase === "resultado" || this.fase === "ranking") && this.proximaEm && t >= this.proximaEm) {
        this.proximaFase();
      }
      if (this.mostrarRankingAte && t > this.mostrarRankingAte) {
        this.mostrarRankingAte = 0;
        this.mudou();
      }
      if (this._sujo) {
        this._sujo = false;
        this.emit("mudou");
      }
    }
    pularParaProxima() {
      if (this.fase === "resultado" || this.fase === "ranking") {
        this.fase = "espera";
        this.proximaEm = 0;
        this.iniciarRodada();
      } else if (this.fase === "espera" || this.fase === "fim") this.iniciarRodada();
    }
    reiniciar(avisar2 = true) {
      this.jogadores.clear();
      this.rodada = 0;
      this.fase = "espera";
      this.respostas = [];
      this.rejeitadas = [];
      this.feed = [];
      this.resultado = null;
      this.vencedor = null;
      this.letra = "";
      this.categorias = [];
      this.desafio = null;
      this.multiplicador = 1;
      this.pendentes = { multiplicador: 1, desafio: false, relampago: false };
      this.historico = [];
      this.proximaEm = 0;
      this.salvarPartida();
      if (avisar2) this.alerta("reiniciado", {});
      this.mudou();
    }
    mostrarRanking(segundos = 10) {
      this.mostrarRankingAte = this.agora() + segundos * 1e3;
      this.mudou();
    }
    // ---------- mensagens do chat ----------
    receberChat(user, texto) {
      const cmd = lerComando(texto);
      if (cmd) {
        if (this.podeComandar(user)) {
          this.executarComando(cmd);
          return { comando: cmd };
        }
        return { ignorado: "comando sem permiss\xE3o" };
      }
      if (this.fase === "sorteio") return null;
      const atual = this.catAtual();
      if (!atual) return null;
      if (atual.pergunta) return this.receberResposta(user, texto, atual);
      const ativas = [atual];
      const achados = interpretarMensagem(texto, ativas, this.letra || "A");
      if (!achados.length) return null;
      if (this.fase !== "jogando") {
        if (this.fase === "pausado") {
          this.rejeitar(user, texto, "cron\xF4metro pausado");
          return null;
        }
        if (this.letra) this.rejeitar(user, texto, "fora do tempo");
        return null;
      }
      const idUser = String(user.id || user.nome).toLowerCase();
      const novo = !this.jogadores.has(idUser);
      if (this.cfg.modo === "sobrevivencia" && this.cfg.sobrevivencia.entradaSoNaPrimeira && this.rodada > 1) {
        const existente = this.jogadores.get(idUser);
        if (novo || existente.rodadas === 0 && existente.entrouNaRodada > 1) {
          this.rejeitar(user, texto, "entrou depois da 1\xAA rodada (sobreviv\xEAncia)");
          return null;
        }
      }
      const j = this.jogador(user);
      if (j.banido) {
        this.rejeitar(user, texto, "jogador bloqueado");
        return null;
      }
      if (this.cfg.modo === "sobrevivencia" && j.eliminado) {
        this.rejeitar(user, texto, "eliminado (sobreviv\xEAncia)");
        return null;
      }
      const novas = [];
      for (const a of achados) {
        const cat = this.categorias.find((c) => c.id === a.catId);
        if (this.respostas.some((r2) => r2.jogadorId === j.id && r2.catId === a.catId && r2.status === "valida")) {
          this.rejeitar(user, `${cat.nome}: ${a.palavra}`, "j\xE1 tem resposta certa nesta rodada");
          continue;
        }
        const r = this.validar(j, cat, a.palavra);
        if (r.status === "valida") this.respostas = this.respostas.filter((x) => !(x.jogadorId === j.id && x.catId === a.catId));
        else {
          const igual = this.respostas.find((x) => x.jogadorId === j.id && x.catId === a.catId && x.norm === r.norm);
          if (igual) continue;
        }
        this.respostas.push(r);
        novas.push(r);
        if (r.status === "pendente") this.aprovarPeloChat(r, novas);
      }
      const certas = novas.filter((r) => r.status === "valida");
      if (novas.length) this.mudou();
      if (certas.length) {
        this.addFeed({ tipo: "resposta", nome: j.nome, foto: j.foto, itens: certas.map((r) => ({ cat: this.nomeCat(r.catId), palavra: r.palavra, status: r.status })) });
        this.alerta("resposta", { nome: j.nome, foto: j.foto, itens: certas.map((r) => ({ catId: r.catId, cat: this.nomeCat(r.catId), palavra: r.palavra, status: r.status })) });
        this.mudou();
      }
      return { respostas: novas.length };
    }
    // rodadas de pergunta: vale a primeira resposta certa de cada pessoa
    receberResposta(user, texto, cat) {
      const c = confereResposta(cat.pergunta, texto);
      if (!c.tentativa) return null;
      if (this.fase !== "jogando") {
        if (this.fase === "pausado") this.rejeitar(user, texto, "cron\xF4metro pausado");
        else if (this.fase !== "sorteio") this.rejeitar(user, texto, "fora do tempo");
        return null;
      }
      const idUser = String(user.id || user.nome).toLowerCase();
      if (this.cfg.modo === "sobrevivencia" && this.cfg.sobrevivencia.entradaSoNaPrimeira && this.rodada > 1 && !this.jogadores.has(idUser)) {
        this.rejeitar(user, texto, "entrou depois da 1\xAA rodada (sobreviv\xEAncia)");
        return null;
      }
      const j = this.jogador(user);
      if (j.banido || this.cfg.modo === "sobrevivencia" && j.eliminado) return null;
      const minhas = this.respostas.filter((r2) => r2.jogadorId === j.id && r2.catId === cat.id);
      if (minhas.some((r2) => r2.status === "valida")) {
        this.rejeitar(user, texto, "j\xE1 acertou");
        return null;
      }
      if (cat.pergunta.tipo === "conta" && minhas.length >= 3) {
        this.rejeitar(user, texto, "acabaram as 3 tentativas");
        return null;
      }
      const r = {
        id: `${this.rodada}-${j.id}-${cat.id}-${minhas.length}`,
        jogadorId: j.id,
        nome: j.nome,
        foto: j.foto,
        catId: cat.id,
        palavra: c.palavra,
        norm: normalizar(c.palavra),
        letra: this.letra,
        ms: this.agora() - this.inicioRodada,
        status: c.certo ? "valida" : "invalida",
        motivo: c.certo ? "" : "resposta errada",
        verificada: c.certo,
        manual: false,
        pontos: 0
      };
      this.respostas.push(r);
      if (c.certo) {
        const ordem = this.respostas.filter((x) => x.catId === cat.id && x.status === "valida").length;
        this.addFeed({ tipo: "resposta", nome: j.nome, foto: j.foto, itens: [{ cat: cat.nome, palavra: `${ordem}\xBA a acertar`, status: "valida" }] });
        this.alerta("resposta", { nome: j.nome, foto: j.foto, itens: [] });
      }
      this.mudou();
      return { respostas: 1 };
    }
    nomeCat(id) {
      return (this.categorias.find((c) => c.id === id) || this.cfg.categorias.find((c) => c.id === id) || { nome: id }).nome;
    }
    validar(j, cat, palavra) {
      const v = this.cfg.validacao;
      const norm = normalizar(palavra);
      const r = {
        id: `${this.rodada}-${j.id}-${cat.id}`,
        jogadorId: j.id,
        nome: j.nome,
        foto: j.foto,
        catId: cat.id,
        palavra,
        norm,
        letra: this.letra,
        ms: this.agora() - this.inicioRodada,
        status: "valida",
        motivo: "",
        verificada: false,
        manual: false,
        pontos: 0
      };
      const semEspaco = norm.replace(/\s/g, "");
      const proibidas = (v.palavrasProibidas || []).map(normalizar).filter(Boolean);
      if (!norm || !/^[a-z]/.test(norm)) {
        r.status = "invalida";
        r.motivo = "n\xE3o \xE9 palavra";
      } else if (norm[0] !== normalizar(this.letra)) {
        r.status = "invalida";
        r.motivo = `n\xE3o come\xE7a com ${this.letra}`;
      } else if (semEspaco.length < v.tamanhoMinimo) {
        r.status = "invalida";
        r.motivo = "muito curta";
      } else if (proibidas.some((p) => norm === p || norm.includes(p))) {
        r.status = "invalida";
        r.motivo = "palavra proibida";
      } else if (/(.)\1\1\1/.test(semEspaco) || !pareceePalavra(palavra)) {
        r.status = "invalida";
        r.motivo = "n\xE3o parece palavra";
      } else if (estaNoDicionario(cat.id, palavra)) {
        r.verificada = true;
      } else if (v.modo === "dicionario" && temDicionario(cat.id) && !this.ehLivre(cat.id)) {
        r.status = "pendente";
        r.motivo = "n\xE3o reconhecida (aprove no painel)";
      } else {
        r.motivo = temDicionario(cat.id) ? "n\xE3o est\xE1 no dicion\xE1rio" : "";
      }
      return r;
    }
    // palavra fora da lista que várias pessoas diferentes mandaram: o chat "aprova" sozinho
    aprovarPeloChat(r, novas) {
      const votos = Number(this.cfg.validacao.votosChat || 0);
      if (!votos) return;
      const iguais = this.respostas.filter((x) => x.catId === r.catId && x.norm === r.norm && x.status === "pendente" && !x.manual);
      if (new Set(iguais.map((x) => x.jogadorId)).size < votos) return;
      for (const x of iguais) {
        if (this.respostas.some((y) => y.jogadorId === x.jogadorId && y.catId === x.catId && y.status === "valida")) continue;
        x.status = "valida";
        x.motivo = "aceita pelo chat";
        if (x !== r && !novas.includes(x)) {
          this.addFeed({ tipo: "resposta", nome: x.nome, foto: x.foto, itens: [{ cat: this.nomeCat(x.catId), palavra: x.palavra, status: "valida" }] });
        }
      }
    }
    // ação do painel: aprovar/recusar resposta
    definirStatus(respostaId, status) {
      const r = this.respostas.find((x) => x.id === respostaId);
      if (!r) return null;
      r.status = status;
      r.manual = true;
      r.motivo = status === "invalida" ? "recusada pelo apresentador" : "aprovada pelo apresentador";
      if (this.fase === "resultado" || this.fase === "ranking" || this.fase === "fim") this.calcularResultado(false);
      this.mudou();
      return r;
    }
    // ---------- pontuação ----------
    calcularResultado(primeiraVez) {
      var _a;
      const P = this.cfg.pontos;
      const catsValidas = this.categorias.filter((c) => !c.eliminada);
      const porCat = {};
      for (const c of catsValidas) porCat[c.id] = [];
      for (const r of this.respostas) {
        r.pontos = 0;
        r.repetida = false;
        r.unica = false;
        r.primeiro = false;
        if (!porCat[r.catId]) {
          if (r.status !== "invalida") r.motivo = "categoria eliminada";
          continue;
        }
        porCat[r.catId].push(r);
      }
      const pontosJog = /* @__PURE__ */ new Map();
      const somar = (id, v) => pontosJog.set(id, (pontosJog.get(id) || 0) + v);
      const participantes = new Set(this.respostas.map((r) => r.jogadorId));
      for (const c of catsValidas) {
        const lista = porCat[c.id];
        if (c.pergunta) {
          const rap = P.rapidez || [15, 12, 10, 8, 6];
          const certas = lista.filter((r) => r.status === "valida").sort((a, b) => a.ms - b.ms);
          certas.forEach((r, i) => {
            var _a2;
            let pts = i < rap.length ? rap[i] : P.acertouPergunta ?? 5;
            if (((_a2 = this.desafio) == null ? void 0 : _a2.id) === "triplo") pts *= 3;
            r.pontos = pts;
            r.primeiro = i === 0;
            r.unica = i === 0;
            r.ordem = i + 1;
            somar(r.jogadorId, pts);
          });
          for (const r of lista) if (r.status !== "valida") r.pontos = 0;
          continue;
        }
        const validas = lista.filter((r) => r.status === "valida").sort((a, b) => a.ms - b.ms);
        const contagem = {};
        for (const r of validas) contagem[r.norm] = (contagem[r.norm] || 0) + 1;
        validas.forEach((r, i) => {
          var _a2, _b, _c, _d, _e;
          r.repetida = contagem[r.norm] > 1;
          r.unica = !r.repetida;
          let pts = r.repetida ? P.repetida : P.valida + P.bonusUnica;
          if (((_a2 = this.desafio) == null ? void 0 : _a2.id) === "sem_repetir" && r.repetida) pts = 0;
          if (i === 0 && P.primeiro) {
            r.primeiro = true;
            pts += P.primeiro;
          }
          if (((_b = this.desafio) == null ? void 0 : _b.id) === "longas" && r.norm.replace(/\s/g, "").length >= 7) pts *= 2;
          if (((_c = this.desafio) == null ? void 0 : _c.id) === "triplo") pts *= 3;
          if (((_d = this.desafio) == null ? void 0 : _d.id) === "raras" && r.unica) pts *= 2;
          if (((_e = this.desafio) == null ? void 0 : _e.id) === "velocidade" && i < 3) pts += 5;
          r.pontos = pts;
          somar(r.jogadorId, pts);
        });
        for (const r of lista) if (r.status === "invalida") {
          r.pontos = P.invalida;
          somar(r.jogadorId, P.invalida);
        }
      }
      const completos = [];
      for (const id of participantes) {
        const ok = catsValidas.every((c) => this.respostas.some((r) => r.jogadorId === id && r.catId === c.id && r.status === "valida"));
        if (ok && catsValidas.length > 1) {
          completos.push(id);
          somar(id, P.completou);
        }
      }
      const rodadaPts = {};
      for (const id of participantes) {
        const j = this.jogadores.get(id);
        let pts = pontosJog.get(id) || 0;
        if (pts > 0) {
          pts = Math.round(pts * (this.multiplicador || 1));
          if (j == null ? void 0 : j.dobro) pts *= 2;
        }
        rodadaPts[id] = pts;
      }
      const anterior = ((_a = this.resultado) == null ? void 0 : _a.rodadaPts) || {};
      for (const id of /* @__PURE__ */ new Set([...Object.keys(anterior), ...Object.keys(rodadaPts)])) {
        const j = this.jogadores.get(id);
        if (!j) continue;
        const delta = (rodadaPts[id] || 0) - (anterior[id] || 0);
        j.pontos += delta;
        j.pontosRodada = rodadaPts[id] || 0;
        if (primeiraVez) j.rodadas += 1;
      }
      if (primeiraVez) {
        for (const r of this.respostas) if (r.status === "valida") {
          const j = this.jogadores.get(r.jogadorId);
          if (j) j.acertos += 1;
        }
      }
      const topRodada = Object.entries(rodadaPts).map(([id, pts]) => {
        var _a2, _b;
        return {
          id,
          pts,
          nome: (_a2 = this.jogadores.get(id)) == null ? void 0 : _a2.nome,
          foto: (_b = this.jogadores.get(id)) == null ? void 0 : _b.foto,
          destaque: this.temDestaque(this.jogadores.get(id)),
          // o que a pessoa comentou e valeu ponto (para o chat ver por que ela ganhou)
          palavra: [...new Set(this.respostas.filter((r) => r.jogadorId === id && r.status === "valida").map((r) => r.palavra))].join(", ")
        };
      }).sort((a, b) => b.pts - a.pts).slice(0, 5);
      this.resultado = {
        rodadaPts,
        completos,
        topRodada,
        participantes: participantes.size,
        categorias: catsValidas.map((c) => ({
          id: c.id,
          nome: c.nome,
          ouro: this.catOuro === c.id,
          pergunta: c.pergunta ? { tipo: c.pergunta.tipo, revelar: c.pergunta.revelar } : null,
          respostas: porCat[c.id].filter((r) => !c.pergunta || r.status === "valida").map((r) => ({ id: r.id, nome: r.nome, foto: r.foto, palavra: r.palavra, ordem: r.ordem, destaque: this.temDestaque(this.jogadores.get(r.jogadorId)), status: r.status, unica: r.unica, repetida: r.repetida, primeiro: r.primeiro, pontos: r.pontos }))
        }))
      };
    }
    aplicarSobrevivencia() {
      if (this.cfg.modo !== "sobrevivencia") return;
      const S = this.cfg.sobrevivencia;
      const vivos = [...this.jogadores.values()].filter((j) => !j.eliminado && !j.banido && (j.rodadas > 0 || this.respostas.some((r) => r.jogadorId === j.id)));
      const eliminadosAgora = [];
      for (const j of vivos) {
        const acertos = this.respostas.filter((r) => r.jogadorId === j.id && r.status === "valida" && this.categorias.find((c) => c.id === r.catId && !c.eliminada)).length;
        if (acertos < S.minimoAcertos) {
          j.vidas -= 1;
          if (j.vidas <= 0) {
            j.eliminado = true;
            eliminadosAgora.push(j);
          }
        }
      }
      if (eliminadosAgora.length) this.alerta("eliminados", { nomes: eliminadosAgora.map((j) => j.nome) });
      const restantes = vivos.filter((j) => !j.eliminado);
      if (this.rodada >= 2 && restantes.length === 1 && vivos.length > 1) this.vencedor = this.publico(restantes[0]);
      else if (restantes.length === 0 && vivos.length > 0) {
        const melhor = [...vivos].sort((a, b) => b.pontosRodada - a.pontosRodada || b.pontos - a.pontos)[0];
        melhor.eliminado = false;
        melhor.vidas = 1;
        this.vencedor = this.publico(melhor);
      }
    }
    // ---------- desafios e presentes ----------
    ativarDesafio(avisar2 = true) {
      if (this.desafio) return false;
      this.desafio = sortear(DESAFIOS);
      if (avisar2) this.alerta("desafio", { desafio: this.desafio, catOuro: this.catOuro ? this.nomeCat(this.catOuro) : null });
      this.mudou();
      return true;
    }
    trocarLetra() {
      if (this.fase !== "jogando" && this.fase !== "pausado" && this.fase !== "sorteio") return false;
      const atual = this.catAtual();
      if (atual == null ? void 0 : atual.pergunta) {
        const nova = { id: `${atual.id}_${Date.now().toString(36)}`, nome: atual.nome, apelidos: [], eliminada: false, tipo: atual.tipo };
        atual.trocada = true;
        nova.pergunta = novaPergunta(atual.tipo);
        this.categorias.push(nova);
        this.letra = letraDaPergunta(nova.pergunta);
        this.alerta("nova_pergunta", { letra: this.letra, falar: nova.pergunta.falar });
        this.mudou();
        return true;
      }
      this.letra = this.sortearLetraNova();
      this.alerta("nova_letra", { letra: this.letra });
      this.mudou();
      return true;
    }
    // troca a categoria da rodada; quem já respondeu a anterior continua valendo
    trocarCategoria() {
      if (this.fase !== "jogando" && this.fase !== "pausado") return false;
      const atual = this.catAtual();
      let ativas = this.cfg.categorias.filter((c) => c.ativa && !c.tipo && !this.categorias.some((x) => x.id === c.id));
      const comLetra = ativas.filter((c) => c.livre || !letrasComRespostas(c.id, 5) || letrasComRespostas(c.id, 5).includes(this.letra));
      if (comLetra.length) ativas = comLetra;
      if (!ativas.length) return false;
      const nova = sortear(ativas);
      if (atual) atual.trocada = true;
      this.categorias.push({ id: nova.id, nome: nova.nome, apelidos: nova.apelidos || [], eliminada: false });
      this.ultimaCat = nova.id;
      if (atual == null ? void 0 : atual.pergunta) this.letra = this.sortearLetraNova();
      this.alerta("nova_categoria", { cat: nova.nome, categoria: nova.nome, catId: nova.id, fala: nova.fala || "", letra: this.letra });
      this.mudou();
      return true;
    }
    ehLivre(catId) {
      var _a;
      return !!((_a = this.cfg.categorias.find((c) => c.id === catId)) == null ? void 0 : _a.livre);
    }
    catAtual() {
      const ativas = this.categorias.filter((c) => !c.eliminada && !c.trocada);
      return ativas[ativas.length - 1] || null;
    }
    adicionarTempo(seg) {
      if (this.fase === "jogando") this.fimEm += seg * 1e3;
      else if (this.fase === "pausado") this.restanteMs += seg * 1e3;
      else return false;
      this.tempoTotal += seg * 1e3;
      this.alerta("mais_tempo", { segundos: seg });
      this.mudou();
      return true;
    }
    receberPresente(user, presente) {
      const registro = { nome: user.nome, foto: user.foto, presente: presente.nome, quantidade: presente.quantidade, diamantes: presente.diamantes, imagem: presente.imagem, t: this.agora(), acoes: [] };
      this.ultimosPresentes.unshift(registro);
      if (this.ultimosPresentes.length > 60) this.ultimosPresentes.length = 60;
      const j = this.jogador(user);
      j.presentes = (j.presentes || 0) + (presente.diamantes || 0) * (presente.quantidade || 1);
      const emRodada = ["sorteio", "jogando", "pausado"].includes(this.fase);
      j.destaqueAte = Math.max(j.destaqueAte || 0, this.rodada + (emRodada ? 1 : 2));
      if (!this.presentesLigados()) {
        this.mudou();
        return registro;
      }
      const nomeP = normalizar(presente.nome);
      const regras = (this.cfg.presentes.regras || []).filter((rg) => rg.ativa !== false && (normalizar(rg.presente) === nomeP || rg.presente === "*" && (presente.diamantes || 0) >= (rg.minDiamantes || 0)));
      const especificas = regras.filter((r) => r.presente !== "*");
      const usar = especificas.length ? especificas : regras.slice(0, 1);
      for (const rg of usar) {
        const chave = `${rg.presente}|${rg.acao}`;
        const ultima = this.recargas.get(chave) || 0;
        if (rg.recarga && this.agora() - ultima < rg.recarga * 1e3) {
          registro.acoes.push(`${rg.acao} (em recarga)`);
          continue;
        }
        const qtd = Math.max(1, presente.quantidade || 1);
        let ok = false;
        switch (rg.acao) {
          case "mais_tempo":
            ok = this.adicionarTempo((Number(rg.valor) || 5) * Math.min(qtd, 20));
            break;
          case "trocar_letra":
            ok = this.trocarLetra();
            break;
          case "trocar_categoria":
          case "eliminar_categoria":
            ok = this.trocarCategoria();
            break;
          case "desafio":
            if (this.fase === "jogando" || this.fase === "pausado") ok = this.ativarDesafio(true);
            else {
              this.pendentes.desafio = true;
              ok = true;
              this.alerta("agendado", { texto: "DESAFIO NA PR\xD3XIMA RODADA!" });
            }
            break;
          case "pontos_dobro_jogador":
            if (this.fase === "jogando" || this.fase === "pausado" || this.fase === "sorteio") {
              j.dobro = true;
              ok = true;
              this.alerta("vantagem", { nome: j.nome, foto: j.foto });
            }
            break;
          case "multiplicador": {
            const m = Math.max(2, Number(rg.valor) || 2);
            if (this.fase === "jogando" || this.fase === "pausado" || this.fase === "sorteio") {
              this.multiplicador = Math.max(this.multiplicador, m);
            } else this.pendentes.multiplicador = Math.max(this.pendentes.multiplicador, m);
            ok = true;
            this.alerta("multiplicador", { valor: m });
            break;
          }
          case "proxima_relampago":
            this.pendentes.relampago = true;
            ok = true;
            this.alerta("agendado", { texto: "PR\xD3XIMA RODADA: REL\xC2MPAGO!" });
            break;
          case "efeito_visual":
            ok = true;
            break;
          default:
            break;
        }
        if (ok) {
          this.recargas.set(chave, this.agora());
          registro.acoes.push(rg.acao);
        } else registro.acoes.push(`${rg.acao} (sem efeito agora)`);
      }
      this.alerta("presente", { nome: user.nome, foto: user.foto, presente: presente.nome, imagem: presente.imagem, quantidade: presente.quantidade, acoes: registro.acoes });
      this.mudou();
      return registro;
    }
    // alguém seguiu a live: vira um balão com a foto (uma vez por pessoa)
    receberSeguidor(user) {
      this.seguidores = this.seguidores || /* @__PURE__ */ new Set();
      const id = String(user.id || user.nome).toLowerCase();
      if (this.seguidores.has(id)) return;
      this.seguidores.add(id);
      this.alerta("seguidor", { nome: user.nome, foto: user.foto });
    }
    // ---------- comandos ----------
    podeComandar(user) {
      if (user.simulador || user.admin) return true;
      if (!this.cfg.comandosChat.ativo) return false;
      const id = String(user.id || "").toLowerCase().replace(/^@/, "");
      const dono = String(this.cfg.tiktok.usuario || "").toLowerCase().replace(/^@/, "");
      const mods = (this.cfg.comandosChat.moderadores || []).map((m) => String(m).toLowerCase().replace(/^@/, "").trim());
      return dono && id === dono || mods.includes(id) || !!user.moderador;
    }
    executarComando(cmd) {
      switch (cmd) {
        case "iniciar":
          this.pularParaProxima();
          break;
        case "encerrar":
          this.encerrarRodada();
          break;
        case "sortearLetra":
          if (!this.trocarLetra()) this.iniciarRodada();
          break;
        case "reiniciar":
          this.reiniciar();
          break;
        case "ranking":
          this.mostrarRanking(10);
          break;
        case "pausar":
          this.pausar();
          break;
        case "continuar":
          this.continuar();
          break;
        case "proxima":
          this.pularParaProxima();
          break;
        default:
          break;
      }
    }
    // ---------- jogadores (painel) ----------
    acaoJogador(id, acao, valor) {
      const j = this.jogadores.get(id);
      if (!j) return;
      if (acao === "eliminar") j.eliminado = true;
      if (acao === "reviver") {
        j.eliminado = false;
        j.vidas = Math.max(1, this.cfg.sobrevivencia.vidas);
      }
      if (acao === "banir") j.banido = true;
      if (acao === "desbanir") j.banido = false;
      if (acao === "pontos") j.pontos += Number(valor) || 0;
      if (acao === "remover") this.jogadores.delete(id);
      this.mudou();
    }
    // ---------- estado para as telas ----------
    publico(j) {
      return { id: j.id, nome: j.nome, foto: j.foto, pontos: j.pontos, pontosRodada: j.pontosRodada, vidas: j.vidas, eliminado: j.eliminado, destaque: this.temDestaque(j) };
    }
    temDestaque(j) {
      if (!j) return false;
      return (j.destaqueAte || 0) >= Math.max(1, this.rodada);
    }
    ranking(n = 10) {
      return [...this.jogadores.values()].filter((j) => !j.banido && (j.rodadas > 0 || j.pontos !== 0)).sort((a, b) => b.pontos - a.pontos || b.acertos - a.acertos).slice(0, n).map((j) => this.publico(j));
    }
    // respostas certas da rodada (as mais recentes primeiro) com marcação de única/repetida
    paredeRespostas() {
      const atual = this.catAtual();
      if (atual == null ? void 0 : atual.pergunta) {
        return this.respostas.filter((r) => r.status === "valida" && r.catId === atual.id).slice(0, 18).map((r, i) => ({ nome: r.nome, foto: r.foto, palavra: `${i + 1}\xBA lugar`, unica: i === 0, destaque: this.temDestaque(this.jogadores.get(r.jogadorId)) }));
      }
      const validas = this.respostas.filter((r) => r.status === "valida");
      const cont = {};
      for (const r of validas) cont[r.norm] = (cont[r.norm] || 0) + 1;
      return validas.slice(-18).reverse().map((r) => ({ nome: r.nome, foto: r.foto, palavra: r.palavra, unica: cont[r.norm] === 1, destaque: this.temDestaque(this.jogadores.get(r.jogadorId)) }));
    }
    tempoRestante() {
      if (this.fase === "jogando") return Math.max(0, this.fimEm - this.agora());
      if (this.fase === "pausado") return this.restanteMs;
      if (this.fase === "sorteio") return this.tempoTotal;
      return 0;
    }
    estadoTela() {
      const contagem = {};
      const ultimas = {};
      for (const r of this.respostas) {
        contagem[r.catId] = (contagem[r.catId] || 0) + 1;
        if (r.status !== "invalida") (ultimas[r.catId] = ultimas[r.catId] || []).unshift({ nome: r.nome, palavra: r.palavra, foto: r.foto });
      }
      const vivos = [...this.jogadores.values()].filter((j) => !j.eliminado && !j.banido && j.rodadas + (this.respostas.some((r) => r.jogadorId === j.id) ? 1 : 0) > 0).length;
      return {
        fase: this.fase,
        rodada: this.rodada,
        letra: this.letra,
        modo: this.cfg.modo,
        relampago: this.relampagoRodada,
        categoria: this.catAtual() ? { id: this.catAtual().id, nome: this.catAtual().nome, tipo: this.catAtual().tipo || null, pergunta: this.catAtual().pergunta && this.fase !== "sorteio" ? this.catAtual().pergunta.texto : null } : null,
        parede: this.paredeRespostas(),
        categorias: this.categorias.map((c, i) => ({ id: c.id, nome: c.nome, num: i + 1, eliminada: c.eliminada, ouro: this.catOuro === c.id, total: contagem[c.id] || 0, ultimas: (ultimas[c.id] || []).slice(0, 3) })),
        restanteMs: this.tempoRestante(),
        tempoTotal: this.tempoTotal,
        proximaMs: this.proximaEm ? Math.max(0, this.proximaEm - this.agora()) : 0,
        desafio: this.desafio,
        multiplicador: this.multiplicador,
        feed: this.feed.slice(0, 8),
        ranking: this.ranking(10),
        resultado: this.resultado ? { ...this.resultado, rodadaPts: void 0 } : null,
        vencedor: this.vencedor,
        mostrarRanking: !!this.mostrarRankingAte,
        jogadoresRodada: new Set(this.respostas.map((r) => r.jogadorId)).size,
        vivos,
        efeitos: this.cfg.efeitos,
        pendentes: this.pendentes
      };
    }
    estadoAdmin() {
      return {
        ...this.estadoTela(),
        respostas: [...this.respostas].reverse(),
        rejeitadas: this.rejeitadas.slice(0, 100),
        jogadores: [...this.jogadores.values()].sort((a, b) => b.pontos - a.pontos),
        ultimosPresentes: this.ultimosPresentes.slice(0, 30)
      };
    }
    // ---------- salvar/carregar placar ----------
    salvarPartida() {
      this.arm.gravar("partida", { rodada: this.rodada, jogadores: [...this.jogadores.values()], letrasUsadas: this.letrasUsadas });
    }
    carregarPartida() {
      const d = this.arm.ler("partida", null);
      if (!d) return;
      this.rodada = d.rodada || 0;
      this.letrasUsadas = d.letrasUsadas || [];
      for (const j of d.jogadores || []) this.jogadores.set(j.id, j);
      if (this.jogadores.size) console.log(`[partida] placar anterior carregado (${this.jogadores.size} jogadores, rodada ${this.rodada}).`);
    }
  };

  // src/padrao.js
  var PADRAO = {
    porta: 3e3,
    // ---- Aplicativo do celular ----
    app: {
      // endereço do servidor na internet (Render) que lê a live para o aplicativo
      servidor: "https://adedonha-ao-vivo.onrender.com"
    },
    // ---- Conexão com a live ----
    tiktok: {
      usuario: "",
      // seu @ do TikTok (sem @)
      conectarAoIniciar: false,
      chaveEuler: ""
      // opcional: chave grátis do eulerstream.com se a conexão falhar por limite
    },
    tikfinity: {
      ativo: false,
      endereco: "ws://localhost:21213/"
    },
    comandosChat: {
      ativo: true,
      // quem pode usar !iniciar, !parar etc. (além do dono da live)
      moderadores: []
    },
    // ---- Rodada ----
    tempoRodada: 30,
    // segundos
    tempoResultado: 15,
    // segundos mostrando o resultado
    tempoRanking: 8,
    // segundos mostrando o ranking entre rodadas
    rodadaAutomatica: true,
    // começa a próxima rodada sozinha
    versaoConfig: 10,
    letras: "ABCDEFGHIJLMNOPRSTUV",
    modo: "presente",
    // competitivo | sobrevivencia | relampago | presente | desafio
    desafioACada: 20,
    // a cada 20 rodadas entra uma rodada desafio (0 = nunca)
    categorias: [
      { id: "fruta", nome: "Fruta", apelidos: ["fruta", "frutas", "fruto"], ativa: true, fala: "uma fruta" },
      { id: "objeto", nome: "Objeto", apelidos: ["objeto", "objetos", "obj", "coisa"], ativa: true, fala: "um objeto" },
      { id: "comida", nome: "Comida", apelidos: ["comida", "comidas", "prato"], ativa: true, fala: "uma comida" },
      { id: "cidade", nome: "Cidade", apelidos: ["cidade", "cid"], ativa: true, fala: "uma cidade" },
      { id: "time", nome: "Time de futebol", apelidos: ["time", "times", "clube"], ativa: true, fala: "um time de futebol" },
      { id: "pais", nome: "Pa\xEDs", apelidos: ["pais", "pa\xEDs", "paises"], ativa: true, fala: "um pa\xEDs" },
      { id: "planta", nome: "Planta", apelidos: ["planta", "plantas", "flor", "arvore"], ativa: true, fala: "uma planta" },
      { id: "animal", nome: "Animal", apelidos: ["animal", "animais", "bicho"], ativa: true, fala: "um animal" },
      { id: "conta", nome: "Continha", tipo: "conta", apelidos: [], ativa: true },
      { id: "ditado", nome: "Ditado popular", tipo: "ditado", apelidos: [], ativa: true },
      { id: "profissao", nome: "Profiss\xE3o", apelidos: ["profissao", "profiss\xE3o", "prof", "trabalho"], ativa: false, fala: "uma profiss\xE3o" },
      { id: "nome", nome: "Nome", apelidos: ["nome", "nomes", "pessoa"], ativa: false, fala: "um nome" },
      { id: "filme", nome: "Filme ou s\xE9rie", apelidos: ["filme", "serie", "s\xE9rie", "filmes"], ativa: false, livre: true, fala: "um filme ou s\xE9rie" },
      { id: "celebridade", nome: "Celebridade", apelidos: ["celebridade", "famoso", "famosa", "celeb"], ativa: false, livre: true, fala: "uma celebridade" }
    ],
    // ---- Validação ----
    validacao: {
      tamanhoMinimo: 2,
      // 'auto' = aceita palavras que começam com a letra (você pode recusar no painel)
      // 'dicionario' = só aceita sozinho o que estiver no dicionário; o resto fica "pendente" até você aprovar
      modo: "dicionario",
      palavrasProibidas: [],
      // palavra fora da lista vale sozinha se tantas pessoas diferentes mandarem a mesma (0 = desligado)
      votosChat: 3
    },
    // ---- Pontuação ----
    pontos: {
      valida: 10,
      bonusUnica: 5,
      // ninguém mais deu a mesma resposta
      repetida: 5,
      // mesma resposta de outra pessoa (coloque 0 para zerar)
      invalida: 0,
      completou: 10,
      // respondeu todas as categorias da rodada
      primeiro: 3,
      // primeiro a responder certo cada categoria
      rapidez: [15, 12, 10, 8, 6],
      // continha/ditado: pontos do 1º, 2º, 3º... a acertar
      acertouPergunta: 5
      // continha/ditado: quem acertou depois do 5º
    },
    // ---- Sobrevivência ----
    sobrevivencia: {
      vidas: 2,
      minimoAcertos: 1,
      // menos acertos que isso na rodada = perde 1 vida
      entradaSoNaPrimeira: true
    },
    // ---- Relâmpago ----
    relampago: { tempo: 15 },
    // ---- Presentes ----
    presentes: {
      ativo: true,
      // Cada regra: presente (nome em inglês como o TikTok manda, ou * = qualquer),
      // minDiamantes (para '*'), acao, valor, recarga (segundos entre ativações)
      regras: [
        { presente: "Rose", acao: "mais_tempo", valor: 5, recarga: 0, ativa: true },
        { presente: "Finger Heart", acao: "mais_tempo", valor: 10, recarga: 0, ativa: true },
        { presente: "Doughnut", acao: "trocar_letra", valor: 0, recarga: 20, ativa: true },
        { presente: "Hand Hearts", acao: "trocar_categoria", valor: 0, recarga: 20, ativa: true },
        { presente: "Confetti", acao: "desafio", valor: 0, recarga: 30, ativa: true },
        { presente: "Perfume", acao: "pontos_dobro_jogador", valor: 0, recarga: 0, ativa: true },
        { presente: "Galaxy", acao: "multiplicador", valor: 2, recarga: 60, ativa: true },
        { presente: "*", minDiamantes: 500, acao: "proxima_relampago", valor: 0, recarga: 60, ativa: false }
      ]
    },
    // ---- Tela ----
    efeitos: {
      sons: true,
      volume: 0.6,
      voz: true,
      // voz que anuncia a categoria e a letra
      vozNatural: true,
      // voz neural (mais natural) vinda do servidor; se falhar, usa a do celular
      vozNome: "pt-BR-FranciscaNeural",
      vozTom: 0,
      // % mais agudo (0 = voz natural, sem distorcer)
      vozVelocidade: 0,
      // % mais rápida/lenta
      musica: true,
      // música de fundo
      volumeMusica: 0.3,
      escurecerFundo: 0.35,
      apresentadora: true,
      // personagem 3D apresentando  // quanto escurecer a sua imagem/vídeo de fundo (0 a 0.9)
      animacoes: true,
      confete: true,
      fotoPerfil: true
    }
  };
  function mesclar(base, extra) {
    if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
    if (base && typeof base === "object") {
      const out = { ...base };
      if (extra && typeof extra === "object") {
        for (const k of Object.keys(extra)) out[k] = k in base ? mesclar(base[k], extra[k]) : extra[k];
      }
      return out;
    }
    return extra === void 0 ? base : extra;
  }
  function migrar(cfg2) {
    var _a;
    if ((cfg2.versaoConfig || 1) < 2) {
      cfg2.validacao.modo = "dicionario";
      if (cfg2.tempoRodada > 60) cfg2.tempoRodada = 60;
      for (const r of ((_a = cfg2.presentes) == null ? void 0 : _a.regras) || []) if (r.acao === "eliminar_categoria") r.acao = "trocar_categoria";
    }
    if (cfg2.versaoConfig < 3) {
      cfg2.versaoConfig = 3;
      cfg2.tempoRodada = 30;
      if (cfg2.relampago) cfg2.relampago.tempo = 15;
    }
    if (cfg2.versaoConfig < 4) {
      cfg2.versaoConfig = 4;
      for (const c of cfg2.categorias || []) if (["nome", "filme", "celebridade"].includes(c.id)) c.livre = true;
    }
    if (cfg2.versaoConfig < 5) {
      cfg2.versaoConfig = 5;
      for (const c of cfg2.categorias || []) if (c.id === "nome") c.livre = false;
    }
    if (cfg2.versaoConfig < 6) {
      cfg2.versaoConfig = 6;
      const novas = structuredClone(PADRAO.categorias);
      const extras = (cfg2.categorias || []).filter((c) => !novas.some((n) => n.id === c.id));
      cfg2.categorias = [...novas, ...extras.map((c) => ({ ...c, ativa: false }))];
      cfg2.validacao.votosChat = 3;
    }
    if (cfg2.versaoConfig < 7) {
      cfg2.versaoConfig = 7;
      for (const id of ["conta", "ditado"]) {
        if (!cfg2.categorias.some((c) => c.id === id)) cfg2.categorias.push(structuredClone(PADRAO.categorias.find((c) => c.id === id)));
      }
    }
    if (cfg2.versaoConfig < 8) {
      cfg2.versaoConfig = 8;
      cfg2.modo = "presente";
      cfg2.desafioACada = 20;
    }
    if (cfg2.versaoConfig < 9) {
      cfg2.versaoConfig = 9;
      if (cfg2.efeitos && cfg2.efeitos.vozTom === 12) cfg2.efeitos.vozTom = 0;
    }
    if (cfg2.versaoConfig < 10) {
      cfg2.versaoConfig = 10;
      if (cfg2.efeitos && cfg2.efeitos.vozNome === "pt-BR-ThalitaMultilingualNeural") cfg2.efeitos.vozNome = "pt-BR-FranciscaNeural";
    }
    return cfg2;
  }

  // src/simulador.js
  var NOMES_BOT = ["Ana_Bia", "joaozinho22", "Mari.Souza", "Pedr\xE3o", "Lu_Gamer", "Carlinha", "Thiago_RJ", "Duda", "Rafa_SP", "Gabi.oficial", "Bruninho", "Lari", "Vini_BH", "Juju", "Felipe007", "Paty", "Leo_Nordeste", "Nanda", "Caio", "Bela"];
  function criarSimulador(jogo, mandarChat) {
    const sim = {
      quantidade: 0,
      timer: null,
      configurar(n) {
        this.quantidade = Math.max(0, Math.min(20, Number(n) || 0));
        clearInterval(this.timer);
        if (this.quantidade > 0) this.timer = setInterval(() => this.passo(), 700);
      },
      passo() {
        if (jogo.fase !== "jogando") return;
        if (Math.random() > 0.35 + this.quantidade * 0.03) return;
        const nome = NOMES_BOT[Math.floor(Math.random() * this.quantidade)];
        const cats = jogo.catAtual() ? [jogo.catAtual()] : [];
        if (!cats.length) return;
        const perg = cats[0].pergunta;
        if (perg) {
          const certo = Math.random() < 0.55;
          const txt = certo ? perg.resposta : perg.tipo === "conta" ? String(Number(perg.resposta) + (Math.random() < 0.5 ? 1 : -2) * Math.ceil(Math.random() * 5)) : "sei l\xE1";
          mandarChat({ id: nome.toLowerCase(), nome, foto: "" }, txt);
          return;
        }
        const L2 = normalizar(jogo.letra);
        const escolher = (c) => {
          const opcoes = palavrasDe(c.id).filter((p) => normalizar(p).startsWith(L2));
          if (Math.random() < 0.1) return "Xablau";
          return opcoes.length ? opcoes[Math.floor(Math.random() * Math.min(opcoes.length, 4))] : null;
        };
        const formato = Math.random();
        let texto = "";
        if (formato < 0.5) {
          const partes = [];
          cats.forEach((c, i) => {
            if (Math.random() < 0.6) {
              const p = escolher(c);
              if (p) partes.push(`${i + 1} ${p}`);
            }
          });
          texto = partes.join(" ");
        } else if (formato < 0.8) {
          texto = cats.map((c) => escolher(c) || "").join(", ");
        } else {
          const c = cats[Math.floor(Math.random() * cats.length)];
          const p = escolher(c);
          texto = p ? `${c.nome.split(" ")[0]}: ${p}` : "kkkkk que dif\xEDcil";
        }
        if (Math.random() < 0.08) texto = "boa noite live!!";
        if (texto) mandarChat({ id: nome.toLowerCase(), nome, foto: "" }, texto);
      }
    };
    return sim;
  }

  // src/central.js
  function criarCentral({ cfg: cfg2, salvarCfg, conexoes: conexoes2, armazenamento: armazenamento3, extras = () => ({}) }) {
    usarArmazenamento(armazenamento3);
    const jogo = new Jogo(cfg2, armazenamento3);
    const clientes = /* @__PURE__ */ new Set();
    const para = (papel, ev, d) => {
      for (const c of clientes) if (!papel || c.papel === papel) c.enviar(ev, d);
    };
    conexoes2.on("chat", ({ user, texto }) => {
      jogo.receberChat(user, texto);
      para("painel", "chat_bruto", { nome: user.nome, texto, t: Date.now() });
    });
    conexoes2.on("presente", ({ user, presente }) => jogo.receberPresente(user, presente));
    conexoes2.on("seguidor", ({ user }) => jogo.receberSeguidor(user));
    conexoes2.on("status", (s) => para("painel", "conexoes", s));
    let ultimoEnvio = 0;
    let agendado = null;
    function enviarEstado() {
      const agora = Date.now();
      const esperar = 120 - (agora - ultimoEnvio);
      if (esperar > 0) {
        if (!agendado) agendado = setTimeout(() => {
          agendado = null;
          enviarEstado();
        }, esperar);
        return;
      }
      ultimoEnvio = agora;
      if ([...clientes].some((c) => c.papel === "tela")) para("tela", "estado", jogo.estadoTela());
      if ([...clientes].some((c) => c.papel === "painel")) para("painel", "estado", jogo.estadoAdmin());
    }
    jogo.on("mudou", enviarEstado);
    jogo.on("evento", (ev) => para(null, "evento", ev));
    const infoConfig = () => ({ cfg: cfg2, acoes: ACOES_PRESENTE, desafios: DESAFIOS, ...extras() });
    function atualizarConfig(parcial) {
      const novo = mesclar(cfg2, parcial);
      for (const k of Object.keys(novo)) cfg2[k] = novo[k];
      salvarCfg(cfg2);
      para("painel", "config", infoConfig());
      para("tela", "efeitos", cfg2.efeitos);
      jogo.mudou();
    }
    const simulador = criarSimulador(jogo, (user, texto) => conexoes2.chat(user, texto, "simulador"));
    async function acao(a) {
      switch (a.tipo) {
        case "iniciar":
          jogo.pularParaProxima();
          break;
        case "encerrar":
          jogo.encerrarRodada();
          break;
        case "pausar":
          jogo.pausar();
          break;
        case "continuar":
          jogo.continuar();
          break;
        case "letra":
          if (!jogo.trocarLetra()) jogo.iniciarRodada();
          break;
        case "reiniciar":
          jogo.reiniciar();
          break;
        case "ranking":
          jogo.mostrarRanking(Number(a.segundos) || 10);
          break;
        case "mais_tempo":
          jogo.adicionarTempo(Number(a.segundos) || 10);
          break;
        case "trocar_categoria":
        case "eliminar_categoria":
          jogo.trocarCategoria();
          break;
        case "desafio":
          if (!jogo.ativarDesafio(true)) jogo.pendentes.desafio = true;
          break;
        case "multiplicador":
          jogo.multiplicador = Math.max(1, Number(a.valor) || 2);
          jogo.alerta("multiplicador", { valor: jogo.multiplicador });
          jogo.mudou();
          break;
        case "proxima_relampago":
          jogo.pendentes.relampago = true;
          jogo.alerta("agendado", { texto: "PR\xD3XIMA RODADA: REL\xC2MPAGO!" });
          jogo.mudou();
          break;
        case "status_resposta": {
          const r = jogo.definirStatus(a.id, a.status);
          if (r && a.salvarDicionario && a.status === "valida") adicionarAoDicionario(r.catId, r.palavra);
          break;
        }
        case "jogador":
          jogo.acaoJogador(a.id, a.acao, a.valor);
          break;
        case "config":
          atualizarConfig(a.cfg);
          break;
        case "config_padrao": {
          const novo = structuredClone(PADRAO);
          novo.tiktok = cfg2.tiktok;
          novo.tikfinity = cfg2.tikfinity;
          novo.porta = cfg2.porta;
          novo.app = cfg2.app;
          atualizarConfig(novo);
          break;
        }
        case "conectar_tiktok":
          conexoes2.conectarTikTok();
          break;
        case "desconectar_tiktok":
          await conexoes2.desconectarTikTok();
          break;
        case "conectar_tikfinity":
          conexoes2.conectarTikFinity();
          break;
        case "desconectar_tikfinity":
          conexoes2.desconectarTikFinity();
          break;
        case "sim_chat":
          conexoes2.chat({ id: String(a.usuario || "teste").toLowerCase(), nome: a.usuario || "Teste", foto: "", simulador: true }, a.texto, "simulador");
          break;
        case "sim_presente":
          conexoes2.presente({ id: String(a.usuario || "teste").toLowerCase(), nome: a.usuario || "Teste", foto: "" }, { nome: a.presente || "Rose", quantidade: Number(a.quantidade) || 1, diamantes: Number(a.diamantes) || 1, imagem: "" }, "simulador");
          break;
        case "sim_seguidor":
          conexoes2.emit("seguidor", { user: { id: String(a.usuario || "f\xE3").toLowerCase(), nome: a.usuario || "F\xE3", foto: "" } });
          break;
        case "teste_voz":
          jogo.alerta("teste_voz", {});
          break;
        case "bots":
          simulador.configurar(Number(a.quantidade) || 0);
          break;
        default:
          return false;
      }
      return true;
    }
    return {
      jogo,
      simulador,
      acao,
      // conecta uma tela ou painel. cliente = { papel: 'tela'|'painel', enviar(evento, dados) }
      conectar(cliente) {
        clientes.add(cliente);
        if (cliente.papel === "tela") {
          cliente.enviar("estado", jogo.estadoTela());
        } else {
          cliente.enviar("estado", jogo.estadoAdmin());
          cliente.enviar("conexoes", conexoes2.status());
          cliente.enviar("config", infoConfig());
        }
        return {
          async receber(a, responder) {
            let ok = false;
            try {
              ok = cliente.papel === "painel" ? await acao(a) : false;
            } catch (e) {
              console.error("[painel] erro na a\xE7\xE3o", a == null ? void 0 : a.tipo, e);
            }
            if (typeof responder === "function") responder({ ok });
          },
          sair() {
            clientes.delete(cliente);
          }
        };
      }
    };
  }

  // app/conexoes-app.js
  function limparEndereco(s) {
    s = String(s || "").trim().replace(/\/+$/, "");
    if (s && !/^https?:\/\//i.test(s)) s = "https://" + s;
    return s;
  }
  var ConexoesApp = class extends Emissor {
    constructor(cfg2) {
      super();
      this.cfg = cfg2;
      this.ws = null;
      this.querConectado = false;
      this.falhas = 0;
      this.timer = null;
      this.tiktok = { status: "desconectado", detalhe: "Digite seu @ e toque em Conectar." };
      this.contadores = { chat: 0, presentes: 0 };
    }
    get servidor() {
      var _a;
      return limparEndereco((_a = this.cfg.app) == null ? void 0 : _a.servidor);
    }
    status() {
      return {
        tiktok: { ...this.tiktok, usuario: this.cfg.tiktok.usuario },
        tikfinity: { status: "desconectado", detalhe: "N\xE3o usado no aplicativo." },
        contadores: this.contadores
      };
    }
    avisar(status, detalhe) {
      if (status) this.tiktok.status = status;
      if (detalhe !== void 0) this.tiktok.detalhe = detalhe;
      this.emit("status", this.status());
    }
    foto(url) {
      if (!url || !this.servidor) return url || "";
      return `${this.servidor}/foto?u=${encodeURIComponent(url)}`;
    }
    chat(user, texto, origem) {
      this.contadores.chat++;
      this.emit("chat", { user, texto: String(texto || ""), origem });
    }
    presente(user, presente, origem) {
      this.contadores.presentes++;
      this.emit("presente", { user, presente, origem });
    }
    conectarTikTok() {
      const usuario = String(this.cfg.tiktok.usuario || "").trim().replace(/^@/, "");
      if (!usuario) {
        this.avisar("erro", "Coloque o seu @ do TikTok.");
        return;
      }
      if (!this.servidor) {
        this.avisar("erro", "Coloque o endere\xE7o do servidor (aba Conex\xE3o).");
        return;
      }
      this.querConectado = true;
      this.falhas = 0;
      fetch(`${this.servidor}/status`, { cache: "no-store" }).catch(() => {
      });
      this.abrir();
    }
    abrir() {
      clearTimeout(this.timer);
      if (this.ws) {
        try {
          this.ws.onclose = null;
          this.ws.close();
        } catch {
        }
      }
      const url = this.servidor.replace(/^http/i, "ws") + "/ws";
      this.avisar("conectando", this.falhas ? "Acordando o servidor... (pode levar at\xE9 1 minuto)" : "Ligando no servidor...");
      let ws;
      try {
        ws = new WebSocket(url);
      } catch {
        this.depois();
        return;
      }
      this.ws = ws;
      ws.onopen = () => {
        this.falhas = 0;
        ws.send(JSON.stringify({ type: "connect", username: String(this.cfg.tiktok.usuario || "").replace(/^@/, "").trim() }));
      };
      ws.onmessage = (e) => {
        let d;
        try {
          d = JSON.parse(e.data);
        } catch {
          return;
        }
        if (d.type === "status") {
          const mapa = { connected: "conectado", connecting: "conectando", error: "erro", offline: "erro", idle: "desconectado", ended: "desconectado" };
          this.avisar(mapa[d.state] || d.state, d.msg || "");
        } else if (d.type === "chat") {
          this.chat({ ...d.user, foto: this.foto(d.user.foto) }, d.texto, "tiktok");
        } else if (d.type === "follow") {
          this.emit("seguidor", { user: { ...d.user, foto: this.foto(d.user.foto) } });
        } else if (d.type === "gift") {
          this.presente({ ...d.user, foto: this.foto(d.user.foto) }, d.presente, "tiktok");
        }
      };
      ws.onclose = () => {
        if (!this.querConectado) return;
        this.falhas++;
        this.avisar("conectando", this.falhas < 15 ? "Acordando o servidor... (pode levar at\xE9 1 minuto)" : "Servidor fora do ar. Confira o endere\xE7o na aba Conex\xE3o.");
        this.depois();
      };
      ws.onerror = () => {
      };
    }
    depois() {
      clearTimeout(this.timer);
      if (this.querConectado) this.timer = setTimeout(() => this.abrir(), 4e3);
    }
    async desconectarTikTok() {
      this.querConectado = false;
      clearTimeout(this.timer);
      if (this.ws) {
        try {
          this.ws.send(JSON.stringify({ type: "disconnect" }));
        } catch {
        }
        try {
          this.ws.onclose = null;
          this.ws.close();
        } catch {
        }
      }
      this.ws = null;
      this.avisar("desconectado", "Desconectado.");
    }
    conectarTikFinity() {
      this.emit("status", this.status());
    }
    desconectarTikFinity() {
    }
  };

  // app/midia-app.js
  var BANCO = "adedonha-midia";
  var db = null;
  var urls = /* @__PURE__ */ new Map();
  function abrir() {
    if (db) return Promise.resolve(db);
    return new Promise((ok, erro) => {
      const r = indexedDB.open(BANCO, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("arquivos", { keyPath: "id" });
      r.onsuccess = () => {
        db = r.result;
        ok(db);
      };
      r.onerror = () => erro(r.error);
    });
  }
  function loja(modo) {
    return db.transaction("arquivos", modo).objectStore("arquivos");
  }
  var pedido = (r) => new Promise((ok, erro) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
  function avisar() {
    window.dispatchEvent(new Event("midia-mudou"));
  }
  var MidiaApp = {
    async listar() {
      await abrir();
      const todos = await pedido(loja("readonly").getAll());
      const comUrl = todos.map((m) => {
        if (!urls.has(m.id)) urls.set(m.id, URL.createObjectURL(m.blob));
        return { id: m.id, tipo: m.tipo, nome: m.nome, mime: m.mime, url: urls.get(m.id) };
      });
      return { musicas: comUrl.filter((m) => m.tipo === "musica"), fundo: comUrl.find((m) => m.tipo === "fundo") || null };
    },
    async adicionar(tipo, arquivo) {
      await abrir();
      if (tipo === "fundo") {
        const todos = await pedido(loja("readonly").getAll());
        for (const m of todos.filter((x) => x.tipo === "fundo")) await this.remover(m.id, false);
      }
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await pedido(loja("readwrite").put({ id, tipo, nome: arquivo.name || "arquivo", mime: arquivo.type || "", blob: arquivo }));
      avisar();
    },
    async remover(id, aviso = true) {
      await abrir();
      await pedido(loja("readwrite").delete(id));
      if (urls.has(id)) {
        URL.revokeObjectURL(urls.get(id));
        urls.delete(id);
      }
      if (aviso) avisar();
    }
  };

  // app/main.js
  init_dist();

  // node_modules/@capacitor-community/text-to-speech/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor-community/text-to-speech/dist/esm/definitions.js
  var QueueStrategy;
  (function(QueueStrategy2) {
    QueueStrategy2[QueueStrategy2["Flush"] = 0] = "Flush";
    QueueStrategy2[QueueStrategy2["Add"] = 1] = "Add";
  })(QueueStrategy || (QueueStrategy = {}));

  // node_modules/@capacitor-community/text-to-speech/dist/esm/index.js
  var TextToSpeech = registerPlugin("TextToSpeech", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.TextToSpeechWeb())
  });
  if ("speechSynthesis" in window) {
    window.speechSynthesis;
  }

  // app/main.js
  window.__midiaApp = MidiaApp;
  if (Capacitor.isNativePlatform()) {
    window.__falarNativo = (texto) => TextToSpeech.speak({ text: texto, lang: "pt-BR", rate: 1, pitch: 1.2, volume: 1, category: "playback" });
  }
  var PREFIXO = "adedonha:";
  var armazenamento2 = {
    ler(chave, padrao) {
      try {
        const v = localStorage.getItem(PREFIXO + chave);
        return v ? JSON.parse(v) : padrao;
      } catch {
        return padrao;
      }
    },
    gravar(chave, valor) {
      try {
        localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
      } catch {
      }
    }
  };
  var salvo = armazenamento2.ler("config", {}) || {};
  var cfg = migrar(mesclar(structuredClone(PADRAO), { versaoConfig: 1, ...salvo }));
  if (!Object.keys(salvo).length) cfg.versaoConfig = 2;
  var conexoes = new ConexoesApp(cfg);
  var central = criarCentral({
    cfg,
    salvarCfg: (c) => armazenamento2.gravar("config", c),
    conexoes,
    armazenamento: armazenamento2,
    extras: () => ({ modo: "app" })
  });
  window.__central = central;
  window.__cfg = cfg;
  window.__servidorVoz = () => {
    var _a;
    return String(((_a = cfg.app) == null ? void 0 : _a.servidor) || "").trim().replace(/\/+$/, "").replace(/^(?!https?:\/\/)/, "https://");
  };
  window.__conexoes = conexoes;
  window.__criarCanal = (opcoes) => {
    var _a;
    const papel = ((_a = opcoes == null ? void 0 : opcoes.query) == null ? void 0 : _a.papel) === "painel" ? "painel" : "tela";
    const ouvintes = {};
    const canal = {
      on(ev, fn) {
        (ouvintes[ev] = ouvintes[ev] || []).push(fn);
        if (ev === "connect") setTimeout(fn, 0);
        return canal;
      },
      emit(ev, dados, responder) {
        if (ev === "acao") ligacao.receber(dados, responder);
      }
    };
    const ligacao = central.conectar({
      papel,
      enviar: (ev, d) => setTimeout(() => (ouvintes[ev] || []).forEach((f) => f(d)), 0)
    });
    return canal;
  };
  window.io = window.__criarCanal;
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
