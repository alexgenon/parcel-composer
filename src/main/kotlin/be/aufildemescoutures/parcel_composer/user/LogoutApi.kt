package be.aufildemescoutures.parcel_composer.user

import io.quarkus.oidc.OidcSession
import io.quarkus.security.Authenticated
import io.smallrye.mutiny.Uni
import java.net.URI
import javax.inject.Inject
import javax.ws.rs.GET
import javax.ws.rs.Path
import javax.ws.rs.core.Response

/**
 * Google does not advertise an end_session_endpoint, so RP-initiated logout is unavailable.
 * This clears the local session cookies and sends the user back to "/" (which triggers a new login).
 */
@Path("logout")
@Authenticated
class LogoutApi {
    @Inject
    lateinit var session: OidcSession

    @GET
    fun logout(): Uni<Response> =
        session.logout().map { Response.seeOther(URI.create("/")).build() }
}
