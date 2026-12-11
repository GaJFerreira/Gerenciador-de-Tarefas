using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Apis.Auth.OAuth2;

namespace GerenciadorTarefas.Api.Authentication;

public sealed class FirebaseTokenVerifier : IFirebaseTokenVerifier
{
    private readonly FirebaseAuth? _firebaseAuth;

    public FirebaseTokenVerifier(IConfiguration configuration, IHostEnvironment environment)
    {
        var projectId = configuration["Firebase:ProjectId"];
        var serviceAccountPath = configuration["Firebase:ServiceAccountPath"];

        if (string.IsNullOrWhiteSpace(projectId))
        {
            if (environment.IsDevelopment())
            {
                return;
            }

            throw new InvalidOperationException("Firebase:ProjectId must be configured.");
        }

        GoogleCredential credential;

        if (!string.IsNullOrWhiteSpace(serviceAccountPath))
        {
            if (!File.Exists(serviceAccountPath))
            {
                if (environment.IsDevelopment())
                {
                    return;
                }

                throw new FileNotFoundException(
                    "The Firebase service account file was not found.",
                    serviceAccountPath);
            }

            credential = GoogleCredential.FromFile(serviceAccountPath);
        }
        else if (environment.IsDevelopment())
        {
            return;
        }
        else
        {
            credential = GoogleCredential.GetApplicationDefault();
        }

        var firebaseApp = FirebaseApp.Create(
            new AppOptions
            {
                Credential = credential,
                ProjectId = projectId,
            },
            $"gerenciador-{Guid.NewGuid():N}");

        _firebaseAuth = FirebaseAuth.GetAuth(firebaseApp);
    }

    public bool IsConfigured => _firebaseAuth is not null;

    public Task<FirebaseToken> VerifyAsync(string idToken, CancellationToken cancellationToken)
    {
        if (_firebaseAuth is null)
        {
            throw new InvalidOperationException("Firebase token verification is not configured.");
        }

        return _firebaseAuth.VerifyIdTokenAsync(idToken, cancellationToken);
    }
}
