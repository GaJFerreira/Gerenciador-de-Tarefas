using FirebaseAdmin.Auth;

namespace GerenciadorTarefas.Api.Authentication;

public interface IFirebaseTokenVerifier
{
    bool IsConfigured { get; }

    Task<FirebaseToken> VerifyAsync(string idToken, CancellationToken cancellationToken);
}
