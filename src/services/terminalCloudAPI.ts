/*
 *                       ######
 *                       ######
 * ############    ####( ######  #####. ######  ############   ############
 * #############  #####( ######  #####. ######  #############  #############
 *        ######  #####( ######  #####. ######  #####  ######  #####  ######
 * ###### ######  #####( ######  #####. ######  #####  #####   #####  ######
 * ###### ######  #####( ######  #####. ######  #####          #####  ######
 * #############  #############  #############  #############  #####  ######
 *  ############   ############  #############   ############  #####  ######
 *                                      ######
 *                               #############
 *                               ############
 * Adyen NodeJS API Library
 * Copyright (c) 2021 Adyen B.V.
 * This file is open source and available under the MIT license.
 * See the LICENSE file for more info.
 */

import Service from "../service";
import Client from "../client";
import getJsonResponse from "../helpers/getJsonResponse";
import Async from "./resource/terminal/cloud/async";
import Sync from "./resource/terminal/cloud/sync";
import { ObjectSerializer, TerminalApiRequest, TerminalApiResponse } from "../typings/terminal/models";

class TerminalCloudAPI extends Service {
    private readonly terminalApiAsync: Async;
    private readonly terminalApiSync: Sync;

    public constructor(client: Client) {
        super(client);
        if (!client.config.terminalApiCloudEndpoint) {
            throw new Error(
                "Terminal API endpoint is not configured. Please provide a valid region or an explicit terminalApiCloudEndpoint in your configuration."
            );
        }
        this.apiKeyRequired = true;
        this.terminalApiAsync = new Async(this);
        this.terminalApiSync = new Sync(this);
    }

    /**
     * Send an asynchronous payment request to the Terminal API.
     *
     * @param terminalApiRequest - The request to send.
     * @returns A promise that resolves to "ok" if the request was successful, or a TerminalApiResponse if there is an error.
     */
    public async(terminalApiRequest: TerminalApiRequest): Promise<string | TerminalApiResponse> {
        const request = ObjectSerializer.serialize(terminalApiRequest, "TerminalApiRequest");
        return getJsonResponse<TerminalApiRequest>(this.terminalApiAsync, request);
    }

    /**
     * Send a synchronous payment request to the Terminal API.
     * @param terminalApiRequest - The request to send.
     * @returns A promise that resolves to a TerminalApiResponse.
     */
    public async sync(terminalApiRequest: TerminalApiRequest): Promise<TerminalApiResponse> {
        const request = ObjectSerializer.serialize(terminalApiRequest, "TerminalApiRequest");
        const response = await getJsonResponse<TerminalApiRequest, TerminalApiResponse>(
            this.terminalApiSync,
            request,
        );

        return ObjectSerializer.deserialize(response, "TerminalApiResponse");
    }
}

export default TerminalCloudAPI;
