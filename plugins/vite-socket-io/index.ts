import type { IncomingMessage, Server as HttpServer } from 'node:http';
import type { Plugin } from 'vite';
import { Server } from 'socket.io';
import { SOCKET_PATH } from '../../src/utils/socketPath';

// Any website open in the same browser could otherwise send HTML to the widgets. Requests from the kit's own page may leave the origin out.
function isOwnPage({ headers: { origin, host } }: IncomingMessage) {
    return !origin || (URL.canParse(origin) && new URL(origin).host === host);
}

// Passes store changes and button presses on to every page showing a widget, such as the editor and OBS.
export function attachSocket(httpServer: HttpServer) {
    // Shares the dev server's port, so there is none to set. Vite's own hot reload socket has to be left alone.
    const io = new Server(httpServer, { path: SOCKET_PATH, destroyUpgrade: false, serveClient: false, allowRequest: (request, decide) => decide(null, isOwnPage(request)) });
    io.on('connection', (socket) => {
        for (const name of ['kvstore:update', 'btnClick']) socket.on(name, message => io.emit(name, message));
    });
    return io;
}

export default function socketIOServer(): Plugin {
    return {
        name: 'vite-socket-io',
        configureServer({ httpServer }) {
            if (httpServer) attachSocket(httpServer as HttpServer);
        },
        configurePreviewServer({ httpServer }) {
            attachSocket(httpServer as HttpServer);
        }
    };
}
