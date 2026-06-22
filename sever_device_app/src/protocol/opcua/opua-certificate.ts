import path from "path";
import { OPCUACertificateManager } from "node-opcua-certificate-manager";

let instance: OPCUACertificateManager | null = null;

export async function getCertificateManager(): Promise<OPCUACertificateManager> {
    if (!instance) {
        instance = new OPCUACertificateManager({
            rootFolder: path.join(process.cwd(), "certificates", "PKI"),
            automaticallyAcceptUnknownCertificate: true, // dev only
            keySize: 2048,
        });
        await instance.initialize();
    }

    return instance;
}

