# Build
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY DahabHostel.sln ./
COPY src/DahabHostel.Domain/DahabHostel.Domain.csproj src/DahabHostel.Domain/
COPY src/DahabHostel.Infrastructure/DahabHostel.Infrastructure.csproj src/DahabHostel.Infrastructure/
COPY src/DahabHostel.Api/DahabHostel.Api.csproj src/DahabHostel.Api/
RUN dotnet restore DahabHostel.sln

COPY src/ src/
RUN dotnet publish src/DahabHostel.Api/DahabHostel.Api.csproj -c Release -o /app/publish --no-restore

# Run
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080
ENTRYPOINT ["dotnet", "DahabHostel.Api.dll"]
